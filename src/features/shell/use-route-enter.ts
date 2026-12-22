import { nextTick, onBeforeUnmount } from 'vue';
import type { ComponentInternalInstance } from 'vue';
import type { RouteLocationNormalized } from 'vue-router';
import { START_LOCATION, useRouter } from 'vue-router';
import { ROUTE_ENTER_ATTRIBUTE } from '@/lib/use-stagger';

const segments = (path: string) => path.split('/').filter(Boolean);

/**
 * A move between the tabs of one page: same params, and only the last path segment differs. The
 * header stays, so the page does not animate in.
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
 * Animates a new page in when the path changes, but not between tabs of one page.
 * `data-route-enter` on <html> stops a `PageHeader` from staggering on top.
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
