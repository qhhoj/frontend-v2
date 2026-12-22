import { useQueryClient } from '@tanstack/vue-query';
import type { QueryClient } from '@tanstack/vue-query';
import { watch } from 'vue';
import { clearToasts } from '@/components/ui/toasts';
import { forgetAllRecentScreens } from '@/features/admin/shell/recent/recent-screens';
import { forgetSubmitDrafts } from '@/features/problems/submit-drafts';
import { useSessionStore } from '@/stores/session.store';
import { useViewerId } from '@/stores/use-viewer-id';

/**
 * `clear()` does not notify mounted observers, which keep showing old data. So active queries
 * without the new viewer's id are reset.
 */
function dropAccountData(queryClient: QueryClient, viewerId: string) {
  queryClient.getMutationCache().clear();
  queryClient.removeQueries({ type: 'inactive' });
  void queryClient.resetQueries({
    type: 'active',
    predicate: (query) => !query.queryKey.includes(viewerId),
  });
}

/**
 * The one place that drops account data when the user changes. It runs after render, when keyed
 * queries have moved to the new viewer. Call once, in the shell.
 */
export function useAccountCacheSync() {
  const session = useSessionStore();
  const queryClient = useQueryClient();
  const viewerId = useViewerId();
  watch(
    () => [session.status, session.user?.id, session.sessionLostCount] as const,
    ([status, userId, lostCount], [previousStatus, previousUserId, previousLostCount]) => {
      if (status === 'anonymous') forgetAllRecentScreens();
      // A session that expired while typing keeps the code for the same account; nobody else gets it.
      const hasExpired = status === 'anonymous' && lostCount !== previousLostCount;
      if (!hasExpired && status !== 'partial')
        forgetSubmitDrafts([userId ?? null, session.impersonatorId]);
      if (previousStatus === 'unknown' || userId === previousUserId) return;
      dropAccountData(queryClient, viewerId.value);
      clearToasts();
    },
    { flush: 'post' },
  );
}
