import { keepPreviousData, useQuery } from '@tanstack/vue-query';
import { useViewerKeyed } from '@/features/contests/use-viewer-keyed';
import { computed, toValue } from 'vue';
import type { MaybeRefOrGetter } from 'vue';
import {
  fetchEveryOrganization,
  fetchJoinRequest,
  fetchJoinRequests,
  fetchMembers,
  fetchOrganization,
  fetchOrganizationPosts,
} from '@/api/organizations.api';
import type { JoinRequestState, MemberSort } from '@/api/types/organizations';
import { useViewerId } from '@/stores/use-viewer-id';

/** Every organization, not one page: the API sorts by name, and a rank by points needs them all. */
export const useOrganizationsQuery = (enabled: MaybeRefOrGetter<boolean> = true) => {
  const viewer = useViewerId();
  return useQuery({
    queryKey: computed(() => ['organizations', 'list', viewer.value]),
    queryFn: () => fetchEveryOrganization(),
    enabled: () => toValue(enabled),
  });
};

export const useOrganizationQuery = (slug: MaybeRefOrGetter<string>) => {
  const viewer = useViewerId();
  return useQuery({
    queryKey: computed(() => ['organizations', 'detail', toValue(slug), viewer.value]),
    queryFn: () => fetchOrganization(toValue(slug)),
  });
};

export interface MemberListOptions {
  sort: MemberSort;
  page: number;
  pageSize: number;
  /** Username substring; ranks then count the matches only. */
  search?: string;
}
export const useMembersQuery = (
  slug: MaybeRefOrGetter<string>,
  options: MaybeRefOrGetter<MemberListOptions>,
) =>
  useQuery({
    queryKey: computed(() => ['organizations', 'members', toValue(slug), { ...toValue(options) }]),
    queryFn: () => fetchMembers(toValue(slug), toValue(options)),
    placeholderData: keepPreviousData,
  });

export const useOrganizationPostsQuery = (
  slug: MaybeRefOrGetter<string>,
  page: MaybeRefOrGetter<number>,
) => {
  return useQuery({
    ...useViewerKeyed(() => ['organizations', 'posts', toValue(slug), toValue(page)]),
    queryFn: () => fetchOrganizationPosts(toValue(slug), toValue(page)),
  });
};

export const useJoinRequestsQuery = (
  slug: MaybeRefOrGetter<string>,
  state: MaybeRefOrGetter<JoinRequestState>,
  page: MaybeRefOrGetter<number>,
  isEnabled: MaybeRefOrGetter<boolean>,
) => {
  return useQuery({
    ...useViewerKeyed(() => [
      'organizations',
      'requests',
      toValue(slug),
      toValue(state),
      toValue(page),
    ]),
    queryFn: () => fetchJoinRequests(toValue(slug), toValue(state), toValue(page)),
    enabled: computed(() => toValue(isEnabled)),
  });
};

/** The viewer's own pending request; idle when there is none. */
export const usePendingRequestQuery = (
  slug: MaybeRefOrGetter<string>,
  id: MaybeRefOrGetter<string | null>,
) =>
  useQuery({
    queryKey: computed(() => ['organizations', 'request', toValue(slug), toValue(id)]),
    queryFn: () => fetchJoinRequest(toValue(slug), toValue(id) as string),
    enabled: computed(() => toValue(id) !== null),
  });
