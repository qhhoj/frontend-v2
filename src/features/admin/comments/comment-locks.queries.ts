import { useQuery } from '@tanstack/vue-query';
import { useViewerKeyed } from '@/features/contests/use-viewer-keyed';
import { toValue } from 'vue';
import type { MaybeRefOrGetter } from 'vue';
import { fetchCommentLocks, unlockCommentPage } from '@/api/comments.api';
import type { CommentPageLink } from '@/api/types/comments';
import { useAdminMutation } from '../ui/use-admin-mutation';

const LOCKS_KEY = ['admin', 'comment-locks'] as const;

export const useCommentLocksQuery = (page: MaybeRefOrGetter<number>) => {
  return useQuery({
    ...useViewerKeyed(() => [...LOCKS_KEY, toValue(page)]),
    queryFn: () => fetchCommentLocks(toValue(page)),
  });
};

/** Opens a locked page for comments again; the list is fetched again. */
export const useUnlockPage = () =>
  useAdminMutation({
    mutate: (link: CommentPageLink) => unlockCommentPage(link.type, link.key),
    invalidates: () => [[...LOCKS_KEY]],
  });
