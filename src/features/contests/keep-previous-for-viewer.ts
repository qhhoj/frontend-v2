/** The part of a TanStack query a placeholder reads: only its key. */
interface QueryWithKey {
  queryKey: readonly unknown[];
}

/**
 * Keeps previous data only for the same viewer, signed out included.
 * Pass a new function for each viewer, because TanStack reuses a shown placeholder while the
 * function is the same.
 */
export const keepPreviousForSameViewer =
  (viewerIdIndex: number, viewerId: string) =>
  <T>(previous: T | undefined, previousQuery: QueryWithKey | undefined): T | undefined => {
    return previousQuery?.queryKey[viewerIdIndex] === viewerId ? previous : undefined;
  };
