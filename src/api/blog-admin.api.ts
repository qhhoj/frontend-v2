import { apiGetPage, apiSend } from './typed';
import type { JsonBodyOf, QueryOf } from './typed';

export type ModerationState = QueryOf<'/admin/posts'>['state'];
/** The flags a moderator flips from the list, one at a time. */
export type PostFlagPatch = Pick<
  JsonBodyOf<'/posts/{id}', 'patch'>,
  'visible' | 'sticky' | 'globalPost'
>;

/**
 * Hiding sets `visible: false`: the post leaves every list, but authors and staff still open it by
 * its link.
 * Send a flag alone, so that a holder of `edit_all_post` skips the write limit.
 */
export const patchPostFlag = (id: string, patch: PostFlagPatch) =>
  apiSend('patch', '/posts/{id}', { path: { id }, body: patch });

/**
 * Needs `judge.edit_all_post`. `search` is title text or an author's exact username, and
 * `organization` is a slug.
 */
export const fetchModerationPosts = (
  state: ModerationState,
  page: number,
  { search = '', organization = '' }: { search?: string; organization?: string } = {},
) =>
  apiGetPage('/admin/posts', {
    query: {
      state,
      page,
      ...(search ? { search } : {}),
      ...(organization ? { organization } : {}),
    },
  });
