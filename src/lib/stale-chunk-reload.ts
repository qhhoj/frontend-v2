import type { Router } from 'vue-router';

/** Chrome, Firefox and Safari wording of a failed `import()`, plus Vite's own CSS preload failure. */
const DYNAMIC_IMPORT_FAILURE =
  /Failed to fetch dynamically imported module|error loading dynamically imported module|Importing a module script failed|Unable to preload CSS/i;

export const isDynamicImportFailure = (error: unknown): boolean =>
  error instanceof Error && DYNAMIC_IMPORT_FAILURE.test(error.message);

export interface StaleChunkReloader {
  /**
   * Loads `target` from the server once per build and target; false when it already did, or cannot
   * remember that it did.
   */
  reload(target: string): boolean;
}

/**
 * A tab from before a deploy asks for chunks that are gone, and one full load fixes it. The attempt
 * is stored per commit and target, to prevent a reload loop.
 */
export function createStaleChunkReloader(
  // a getter: merely touching sessionStorage throws when site data is blocked
  getStorage: () => Pick<Storage, 'getItem' | 'setItem'>,
  commit: string,
  load: (target: string) => void,
): StaleChunkReloader {
  let reloading = false;
  return {
    reload(target) {
      if (reloading) return false;
      const key = `stale-chunk-reload:${commit}:${target}`;
      try {
        const storage = getStorage();
        if (storage.getItem(key)) return false;
        storage.setItem(key, '1');
      } catch {
        return false;
      }
      reloading = true;
      load(target);
      return true;
    },
  };
}

/** The destination as a full URL on this site, or null when it would lead to another one. */
function sameOriginUrl(href: string): string | null {
  if (href.startsWith('//')) return null;
  const url = new URL(href, window.location.origin);
  return url.origin === window.location.origin ? url.href : null;
}

/**
 * A failed preload reloads one task later, so that a navigation error of the same failure wins and
 * reloads its destination.
 */
export function installStaleChunkReload(router: Router, reloader: StaleChunkReloader): void {
  router.onError((error, to) => {
    if (!isDynamicImportFailure(error)) return;
    const target = sameOriginUrl(router.resolve(to.fullPath).href);
    if (target) reloader.reload(target);
  });
  window.addEventListener('vite:preloadError', () => {
    setTimeout(() => reloader.reload(window.location.href), 0);
  });
}
