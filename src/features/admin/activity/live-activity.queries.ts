import { useQuery } from '@tanstack/vue-query';
import { computed, toValue } from 'vue';
import type { MaybeRefOrGetter } from 'vue';
import { fetchLiveActivity } from '@/api/activity-admin.api';
import { useViewerId } from '@/stores/use-viewer-id';

/** Refreshes on its own: a visitor list that is 30 seconds old is still a fair picture of who is online. */
const LIVE_REFRESH_MS = 30_000;

/** The live visitors of one page; the strip (page 1) and the rail card share the cache entry for page 1. */
export function useLiveActivityQuery(page: MaybeRefOrGetter<number>) {
  const viewer = useViewerId();
  return useQuery({
    queryKey: computed(() => ['admin', 'activity', 'live', toValue(page), viewer.value]),
    queryFn: () => fetchLiveActivity(toValue(page)),
    refetchInterval: LIVE_REFRESH_MS,
  });
}
