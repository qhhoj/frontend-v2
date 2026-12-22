import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query';
import { useViewerKeyed } from '@/features/contests/use-viewer-keyed';
import type { QueryClient } from '@tanstack/vue-query';
import { computed, toValue } from 'vue';
import type { MaybeRefOrGetter } from 'vue';
import {
  deleteComment,
  editComment,
  fetchCommentPage,
  fetchRevisions,
  lockCommentPage,
  postComment,
  setCommentHidden,
  unlockCommentPage,
  voteComment,
} from '@/api/comments.api';
import type { CommentDraft } from '@/api/comments.api';
import type { CommentPageType, CommentThreadPage } from '@/api/types/comments';
import type { VoteScore } from '@/api/types/votes';

/** Every cached page number (and viewer) of one comment page. */
export const commentPageKey = (type: CommentPageType, key: string) =>
  ['comments', 'page', type, key] as const;

/**
 * After a write on a page: its comment pages, and what counts its comments (a blog post's `commentCount`, the home and
 * profile lists of recent comments). `editedId` also drops that comment's cached history.
 */
export function invalidateCommentPage(
  queryClient: QueryClient,
  type: CommentPageType,
  key: string,
  editedId?: string,
) {
  const keys: (readonly unknown[])[] = [commentPageKey(type, key), ['home']];
  if (type === 'blog') keys.push(['posts']);
  if (editedId) keys.push(['comments', 'revisions', editedId], ['comments', 'detail', editedId]);
  return Promise.all(keys.map((queryKey) => queryClient.invalidateQueries({ queryKey })));
}

export const useCommentPageQuery = (
  type: MaybeRefOrGetter<CommentPageType>,
  key: MaybeRefOrGetter<string>,
  page: MaybeRefOrGetter<number>,
) => {
  return useQuery({
    ...useViewerKeyed(() => [...commentPageKey(toValue(type), toValue(key)), toValue(page)]),
    queryFn: () => fetchCommentPage(toValue(type), toValue(key), toValue(page)),
  });
};

export const useRevisionsQuery = (
  id: MaybeRefOrGetter<string>,
  isEnabled: MaybeRefOrGetter<boolean>,
) =>
  useQuery({
    queryKey: computed(() => ['comments', 'revisions', toValue(id)]),
    queryFn: () => fetchRevisions(toValue(id)),
    enabled: computed(() => toValue(isEnabled)),
  });

/** Sends a vote and puts the answer in the cached pages, so a comment shown again has its new score without a refetch. */
export function useCommentVote() {
  const queryClient = useQueryClient();
  return async (id: string, score: VoteScore) => {
    const answer = await voteComment(id, score);
    queryClient.setQueriesData<CommentThreadPage>({ queryKey: ['comments', 'page'] }, (page) =>
      page?.comments.some((comment) => comment.id === id)
        ? {
            ...page,
            comments: page.comments.map((comment) =>
              comment.id === id ? { ...comment, ...answer } : comment,
            ),
          }
        : page,
    );
    return answer;
  };
}

/** The writes of one comment page; each refreshes the page once it lands (and on a refusal, which may mean the page changed). */
export function useCommentWrites(
  type: MaybeRefOrGetter<CommentPageType>,
  key: MaybeRefOrGetter<string>,
) {
  const queryClient = useQueryClient();
  const refresh = (editedId?: string) =>
    invalidateCommentPage(queryClient, toValue(type), toValue(key), editedId);
  return {
    post: useMutation({
      mutationFn: (draft: CommentDraft) => postComment(toValue(type), toValue(key), draft),
      onSuccess: () => refresh(),
    }),
    edit: useMutation({
      mutationFn: ({ id, body }: { id: string; body: string }) => editComment(id, body),
      onSuccess: (_answer, { id }) => refresh(id),
    }),
    hide: useMutation({
      mutationFn: (id: string) => setCommentHidden(id, true),
      onSettled: () => refresh(),
    }),
    unhide: useMutation({
      mutationFn: (id: string) => setCommentHidden(id, false),
      onSettled: () => refresh(),
    }),
    remove: useMutation({
      mutationFn: (id: string) => deleteComment(id),
      onSettled: (_answer, _error, id) => refresh(id),
    }),
    setLocked: useMutation({
      mutationFn: (locked: boolean) =>
        locked
          ? lockCommentPage(toValue(type), toValue(key))
          : unlockCommentPage(toValue(type), toValue(key)),
      onSettled: () => refresh(),
    }),
    refresh,
  };
}
