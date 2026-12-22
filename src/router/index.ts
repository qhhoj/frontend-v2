import { watch } from 'vue';
import { START_LOCATION, createRouter, createWebHistory } from 'vue-router';
import type {
  RouteLocationNormalized,
  Router,
  RouterHistory,
  RouterScrollBehavior,
} from 'vue-router';
import { onGateRequired } from '@/api/client';
import { i18n, translate } from '@/i18n';
import { useLoadingStore } from '@/stores/loading.store';
import { useSessionStore } from '@/stores/session.store';
import { takeSocialReturn } from '@/features/auth/social-return';
import { clearPendingNav } from '@/features/shell/nav-items';
import { focusMain } from './focus-main';
import { resolveNavigation } from './guards';
import { trackFirstPage } from '@/lib/arrived-by-redirect';
import { pageTitle } from './page-title';
import { preloadRouteComponents } from './preload';
import { routes } from './routes';

/**
 * Back/forward restores the saved position; a hash scrolls to its element; a query-only change (a
 * tab, a filter) keeps the position; a new page starts at the top.
 */
export const scrollOnNavigation: RouterScrollBehavior = (to, from, saved) => {
  if (saved) return saved;
  if (to.hash) return { el: to.hash };
  return to.path === from.path ? false : { top: 0 };
};

/**
 * A new path is a new page, so focus must leave the old one. The first load and query-only changes
 * keep their own focus handling.
 */
export const isNewPage = (to: RouteLocationNormalized, from: RouteLocationNormalized) =>
  from !== START_LOCATION && to.path !== from.path;

/**
 * A redirect chain shares one loading source, because the original navigation never reaches
 * `afterEach`. A cancelled one must not end its replacement's source.
 */
function installNavigationLoading(router: Router) {
  const navigationSources = new WeakMap<object, symbol>();
  const sourceOf = (to: RouteLocationNormalized) =>
    navigationSources.get(to) ?? (to.redirectedFrom && navigationSources.get(to.redirectedFrom));
  const endNavigation = (to: RouteLocationNormalized) => {
    const source = sourceOf(to);
    if (source) useLoadingStore().end(source);
  };
  router.beforeEach((to) => {
    const source = sourceOf(to) || Symbol('navigation');
    navigationSources.set(to, source);
    useLoadingStore().beginPage(source);
    // The page's code downloads while the session loads, not after it.
    preloadRouteComponents(to);
    return resolveNavigation(to, useSessionStore());
  });
  // afterEach also runs for cancelled and duplicate navigations; onError covers a failed chunk or a throwing guard.
  router.afterEach((to) => {
    endNavigation(to);
    clearPendingNav();
  });
  router.onError((_error, to) => {
    endNavigation(to);
    clearPendingNav();
  });
}

/**
 * A request refused by a gate reloads the session and applies the navigation rules again. Refused
 * requests at the same time share one reload.
 */
function installGateSync(router: Router) {
  const reloadAndApplyRules = async () => {
    const session = useSessionStore();
    await session.refresh().catch(() => undefined);
    const target = await resolveNavigation(router.currentRoute.value, session);
    if (target !== true) await router.replace(target);
  };
  let syncing: Promise<void> | null = null;
  const syncToGate = () => {
    syncing ??= reloadAndApplyRules().finally(() => (syncing = null));
    return syncing;
  };
  onGateRequired(() => void syncToGate());
}

/**
 * When the session ends without the viewer asking, a page that needs one sends them to sign-in and
 * brings them back afterwards.
 */
export function installLostSessionRedirect(router: Router) {
  let watching = false;
  // The store needs the app's pinia, which exists only once the first navigation starts.
  router.beforeEach(() => {
    if (watching) return;
    watching = true;
    const session = useSessionStore();
    watch(
      () => session.sessionLostCount,
      async () => {
        const target = await resolveNavigation(router.currentRoute.value, session);
        if (target !== true) await router.replace(target);
      },
    );
  });
}

/**
 * A social sign-in lands on `/` after a full page load, so this goes back to the page the viewer
 * came from. It must run after the session guard.
 */
function installSocialReturn(router: Router) {
  router.beforeEach((to, from) => {
    if (from !== START_LOCATION || to.path !== '/') return true;
    if (useSessionStore().status !== 'authenticated') return true;
    return takeSocialReturn() ?? true;
  });
}

export function createAppRouter(history: RouterHistory = createWebHistory()): Router {
  const router = createRouter({ history, routes, scrollBehavior: scrollOnNavigation });
  installNavigationLoading(router);
  installGateSync(router);
  installLostSessionRedirect(router);
  installSocialReturn(router);
  trackFirstPage(router);
  const titleDocument = () => {
    if (typeof document === 'undefined') return; // hook can fire after the DOM is torn down
    const title =
      pageTitle.value ?? translate(router.currentRoute.value.meta.titleKey ?? 'app.name');
    document.title = `${title} · QHHOJ`;
  };
  router.afterEach((to, from, failure) => {
    if (!failure && isNewPage(to, from)) focusMain();
  });
  router.afterEach(titleDocument);
  watch([() => i18n.global.locale.value, pageTitle], titleDocument);
  return router;
}
