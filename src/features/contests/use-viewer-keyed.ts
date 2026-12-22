import { computed } from 'vue';
import { useViewerId } from '@/stores/use-viewer-id';
import { keepPreviousForSameViewer } from './keep-previous-for-viewer';

/**
 * Query key and placeholder for an account-owned list. `parts` must have the same length on every
 * call.
 */
export function useViewerKeyed<Part>(parts: () => readonly Part[]) {
  const viewer = useViewerId();
  const viewerIdIndex = parts().length;
  return {
    queryKey: computed(() => [...parts(), viewer.value]),
    placeholderData: computed(() => keepPreviousForSameViewer(viewerIdIndex, viewer.value)),
  };
}
