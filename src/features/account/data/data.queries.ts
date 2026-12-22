import { useQuery } from '@tanstack/vue-query';
import { computed } from 'vue';
import { fetchDataExportStatus } from '@/api/account.api';
import { useSessionStore } from '@/stores/session.store';
import { pollInterval } from './data-export';

export const DATA_EXPORT_KEY = ['account', 'data-export'] as const;

/**
 * The viewer's export status, polled while a job runs. A 404 reaches the page at once and shows as
 * "not available".
 * Never asked while viewing as another user, because the backend refuses private data to staff.
 */
export function useDataExportQuery() {
  const session = useSessionStore();
  return useQuery({
    queryKey: computed(() => [...DATA_EXPORT_KEY, session.user?.id] as const),
    queryFn: fetchDataExportStatus,
    enabled: computed(() => session.status === 'authenticated' && !session.impersonatorId),
    refetchInterval: (query) => pollInterval(query.state.data),
  });
}
