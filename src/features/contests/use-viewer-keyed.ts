import { computed } from 'vue';
import { useViewerId } from '@/stores/use-viewer-id';
import { keepPreviousForSameViewer } from './keep-previous-for-viewer';

/**
 * Spread into `useQuery` for an account-owned list: the key is `parts` plus the viewer id, and a placeholder page is kept
 * only for the same viewer. `parts` must have the same length on every call (the viewer id's index is taken from the first).
 */
export function useViewerKeyed<Part>(parts: () => readonly Part[]) {
  const viewer = useViewerId();
  const viewerIdIndex = parts().length;
  return {
    queryKey: computed(() => [...parts(), viewer.value]),
    placeholderData: computed(() => keepPreviousForSameViewer(viewerIdIndex, viewer.value)),
  };
}
