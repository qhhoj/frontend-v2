/**
 * The attribute `useRouteEnter` keeps on <html> while a page change plays (its own enter animation
 * covers the page, so a PageHeader that mounts in it does not stagger a second time).
 */
export const ROUTE_ENTER_ATTRIBUTE = 'data-route-enter';

/** True unless a page change is playing: the one-time check a part makes in `setup` before it adds `t-stagger`. */
export const staggerOnMount = (): boolean =>
  typeof document === 'undefined' || !document.documentElement.hasAttribute(ROUTE_ENTER_ATTRIBUTE);
