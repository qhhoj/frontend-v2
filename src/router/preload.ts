import type { RouteLocationNormalized, RouteLocationRaw, Router } from 'vue-router';

type LazyComponent = () => Promise<unknown>;

/**
 * Starts the lazy page chunks without waiting. The router reuses the cached import and reports a
 * failure itself.
 */
export function preloadRouteComponents(route: Pick<RouteLocationNormalized, 'matched'>): void {
  for (const record of route.matched)
    for (const component of Object.values(record.components ?? {}))
      if (typeof component === 'function')
        void (component as LazyComponent)().catch(() => undefined);
}

/** The same for a place the viewer is about to go to (the page after sign-in). */
export function preloadRoute(router: Router, location: RouteLocationRaw): void {
  preloadRouteComponents(router.resolve(location));
}
