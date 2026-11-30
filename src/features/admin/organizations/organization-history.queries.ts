import { useQuery } from '@tanstack/vue-query';
import { useViewerKeyed } from '@/features/contests/use-viewer-keyed';
import { toValue } from 'vue';
import type { MaybeRefOrGetter } from 'vue';
import { fetchOrganizationHistory } from '@/api/organizations-admin.api';

/** Under `['organizations', …]`, so every organization write (edit, kick) refreshes it. */
export const organizationHistoryKey = (slug: string) => ['organizations', 'history', slug] as const;

export const useOrganizationHistoryQuery = (
  slug: MaybeRefOrGetter<string>,
  page: MaybeRefOrGetter<number>,
) => {
  return useQuery({
    ...useViewerKeyed(() => [...organizationHistoryKey(toValue(slug)), toValue(page)]),
    queryFn: () => fetchOrganizationHistory(toValue(slug), toValue(page)),
  });
};
