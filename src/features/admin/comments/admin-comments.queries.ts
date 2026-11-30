import { useQuery } from '@tanstack/vue-query';
import { useViewerKeyed } from '@/features/contests/use-viewer-keyed';
import { toValue } from 'vue';
import type { MaybeRefOrGetter } from 'vue';
import { fetchAdminComments, setCommentsHidden } from '@/api/comments.api';
import type { AdminCommentQuery } from '@/api/comments.api';
import { useAdminMutation } from '../ui/use-admin-mutation';

const COMMENTS_KEY = ['admin', 'comments'] as const;

export const useAdminCommentsQuery = (query: MaybeRefOrGetter<AdminCommentQuery>) => {
  return useQuery({
    ...useViewerKeyed(() => [...COMMENTS_KEY, toValue(query)]),
    queryFn: () => fetchAdminComments(toValue(query)),
  });
};

/** Hide or show many comments; the list and the report queue (its hidden chips) are fetched again. */
export const useBulkHide = () =>
  useAdminMutation({
    mutate: ({ ids, hidden }: { ids: string[]; hidden: boolean }) => setCommentsHidden(ids, hidden),
    invalidates: () => [[...COMMENTS_KEY], ['admin', 'comment-reports']],
  });
