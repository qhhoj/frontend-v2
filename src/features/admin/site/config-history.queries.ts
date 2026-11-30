import { useQuery } from '@tanstack/vue-query';
import { useViewerKeyed } from '@/features/contests/use-viewer-keyed';
import { toValue } from 'vue';
import type { MaybeRefOrGetter } from 'vue';
import { fetchConfigRevisions } from '@/api/site-admin.api';

export const configHistoryKey = ['admin', 'config-history'] as const;

export const useConfigHistoryQuery = (
  key: MaybeRefOrGetter<string>,
  page: MaybeRefOrGetter<number>,
) => {
  return useQuery({
    ...useViewerKeyed(() => [...configHistoryKey, toValue(key), toValue(page)]),
    queryFn: () => fetchConfigRevisions(toValue(key), toValue(page)),
  });
};
