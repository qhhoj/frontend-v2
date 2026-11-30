import { nextTick, onBeforeUnmount } from 'vue';
import type { ComponentInternalInstance } from 'vue';
import type { RouteLocationNormalized } from 'vue-router';
import { START_LOCATION, useRouter } from 'vue-router';
import { ROUTE_ENTER_ATTRIBUTE } from '@/lib/use-stagger';

const segments = (path: string) => path.split('/').filter(Boolean);

/**
 * A move between the tabs or sections of one page: the same params, and the paths share everything but their last segment
 * (`/contests/abc` to `/contests/abc/standings`, `/users/x/solved` to `/users/x/pp`, `/settings/profile` to
 * `/settings/security`). The page header stays, so the page does not enter again.
 */
export function isSectionSwitch(to: RouteLocationNormalized, from: RouteLocationNormalized) {
  if (JSON.stringify(to.params) !== JSON.stringify(from.params)) return false;
  const before = segments(from.path);
  const after = segments(to.path);
  let common = 0;
  while (common < before.length && common < after.length && before[common] === after[common])
    common += 1;
  return common >= 1 && common >= before.length - 1 && common >= after.length - 1;
}

/** The elements a routed page renders: its root, or every top-level node of a fragment root. */
export function pageElements(
  instance: ComponentInternalInstance | null | undefined,
): HTMLElement[] {
  const tree = instance?.subTree;
  if (!tree?.el) return [];
  if (tree.el instanceof HTMLElement) return [tree.el];
  const found: HTMLElement[] = [];
  const end = tree.anchor ?? null;
  for (let node = tree.el.nextSibling; node && node !== end; node = node.nextSibling)
    if (node instanceof HTMLElement) found.push(node);
  return found;
}

/**
 * Page enter (transitions.dev 08, its entering half): when the path changes (not a query change, not the first load, not a move
 * between tabs of one page) the new page's root elements get `t-page-enter`, a short rise and fade that leaves nothing
 * transformed once it ends. `page()` returns the routed component's instance (App.vue holds it by ref). Scroll restoration,
 * focus on #main and the loading layer are the router's and are not touched. While it plays, <html> carries
 * `data-route-enter` so a PageHeader mounted in it does not stagger on top.
 */
export function useRouteEnter(page: () => { $: ComponentInternalInstance } | null | undefined) {
  const router = useRouter();
  let release: ReturnType<typeof setTimeout> | undefined;
  const stop = router.afterEach((to, from, failure) => {
    if (failure || from === START_LOCATION || to.path === from.path) return;
    document.documentElement.setAttribute(ROUTE_ENTER_ATTRIBUTE, '');
    clearTimeout(release);
    release = setTimeout(
      () => document.documentElement.removeAttribute(ROUTE_ENTER_ATTRIBUTE),
      700,
    );
    if (isSectionSwitch(to, from)) return;
    void nextTick(() => {
      for (const element of pageElements(page()?.$)) {
        element.classList.remove('t-page-enter');
        void element.offsetWidth;
        element.classList.add('t-page-enter');
        element.addEventListener('animationend', () => element.classList.remove('t-page-enter'), {
          once: true,
        });
      }
    });
  });
  onBeforeUnmount(() => {
    stop();
    clearTimeout(release);
  });
}
