import { useQuery } from '@tanstack/vue-query';
import { useViewerKeyed } from '@/features/contests/use-viewer-keyed';
import { toValue } from 'vue';
import type { MaybeRefOrGetter } from 'vue';
import { fetchAdminOrganizations } from '@/api/organizations-admin.api';
import type { OrganizationListFilters } from '@/api/organizations-admin.api';

/** The staff list under `['organizations', 'list', …]`, so every organization write refreshes it too. */
export const useAdminOrganizationsQuery = (
  page: MaybeRefOrGetter<number>,
  search: MaybeRefOrGetter<string>,
  filters: MaybeRefOrGetter<OrganizationListFilters>,
  enabled: MaybeRefOrGetter<boolean>,
) => {
  return useQuery({
    ...useViewerKeyed(() => [
      'organizations',
      'list',
      'admin',
      toValue(page),
      toValue(search),
      { ...toValue(filters) },
    ]),
    queryFn: () => fetchAdminOrganizations(toValue(page), toValue(search), toValue(filters)),
    enabled: () => toValue(enabled),
  });
};
