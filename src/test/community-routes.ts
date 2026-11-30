import { commentThreadPage, homeResponse } from './community-fixtures';
import { ok } from './mock-api';
import type { MockHandler } from './mock-api';
import type { CommentPageType, CommentThreadPage } from '../api/types/comments';

type Routes = Record<string, MockHandler>;
/** `/home` for the community screens: recent comments, new problems and the top users. */
export const communityHomeRoutes: Routes = { 'GET /home': ok(homeResponse()) };
/** `GET /comments/pages/<type>/<key>`: an open page with no comments unless `overrides` says otherwise. */
export const commentPageRoute = (
  type: CommentPageType,
  key: string,
  overrides: Partial<CommentThreadPage> = {},
): Routes => ({
  [`GET /comments/pages/${type}/${encodeURIComponent(key)}`]: ok(
    commentThreadPage({
      page: { type, key, title: key },
      comments: [],
      pagination: { page: 1, pageSize: 20, total: 0 },
      ...overrides,
    }),
  ),
});
