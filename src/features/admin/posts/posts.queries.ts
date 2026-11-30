import { useQuery } from '@tanstack/vue-query';
import { useViewerKeyed } from '@/features/contests/use-viewer-keyed';
import { toValue } from 'vue';
import type { MaybeRefOrGetter } from 'vue';
import { fetchModerationPosts } from '@/api/blog-admin.api';
import type { ModerationState } from '@/api/blog-admin.api';

export const useModerationPostsQuery = (
  state: MaybeRefOrGetter<ModerationState>,
  page: MaybeRefOrGetter<number>,
  search: MaybeRefOrGetter<string> = '',
  organization: MaybeRefOrGetter<string> = '',
) => {
  return useQuery({
    ...useViewerKeyed(() => [
      'admin',
      'posts',
      toValue(state),
      toValue(page),
      toValue(search),
      toValue(organization),
    ]),
    queryFn: () =>
      fetchModerationPosts(toValue(state), toValue(page), {
        search: toValue(search),
        organization: toValue(organization),
      }),
  });
};
