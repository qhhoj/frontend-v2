import { useQuery } from '@tanstack/vue-query';
import { useViewerKeyed } from '@/features/contests/use-viewer-keyed';
import { computed, toValue } from 'vue';
import type { MaybeRefOrGetter } from 'vue';
import { fetchComposeOptions, fetchMyDrafts, fetchPost, fetchPosts } from '@/api/blog.api';
import type { PostFeed } from '@/api/types/blog';
import { ANONYMOUS_VIEWER, useViewerId } from '@/stores/use-viewer-id';
import { keepPreviousForSameViewer } from '@/features/contests/keep-previous-for-viewer';

export const usePostsQuery = (feed: MaybeRefOrGetter<PostFeed>, page: MaybeRefOrGetter<number>) => {
  return useQuery({
    ...useViewerKeyed(() => ['posts', 'list', toValue(feed), toValue(page)]),
    queryFn: () => fetchPosts(toValue(feed), toValue(page)),
  });
};

/**
 * An empty id (the editor's new post) fetches nothing. The editor passes `staleTime: 0`, so it
 * always reads the stored copy.
 */
export const usePostQuery = (
  id: MaybeRefOrGetter<string>,
  options: { staleTime?: number } = {},
) => {
  const viewer = useViewerId();
  return useQuery({
    queryKey: computed(() => ['posts', 'detail', toValue(id), viewer.value]),
    queryFn: () => fetchPost(toValue(id)),
    enabled: computed(() => toValue(id) !== ''),
    ...options,
  });
};

/** The signed-in viewer's drafts and scheduled posts (a `posts` list key, so saves refresh it). */
export const useMyDraftsQuery = (page: MaybeRefOrGetter<number>) => {
  const viewer = useViewerId();
  return useQuery({
    queryKey: computed(() => ['posts', 'list', 'drafts', toValue(page), viewer.value]),
    queryFn: () => fetchMyDrafts(toValue(page)),
    enabled: computed(() => viewer.value !== ANONYMOUS_VIEWER),
    placeholderData: computed(() => keepPreviousForSameViewer(4, viewer.value)),
  });
};

/** Where the signed-in viewer may post: personal posts and which organizations. */
export const useComposeOptionsQuery = () => {
  const viewer = useViewerId();
  return useQuery({
    queryKey: computed(() => ['posts', 'compose-options', viewer.value]),
    queryFn: fetchComposeOptions,
    enabled: computed(() => viewer.value !== ANONYMOUS_VIEWER),
    staleTime: 60_000,
  });
};
