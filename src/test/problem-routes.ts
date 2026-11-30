import type { ProblemDetail } from '@/api/types/problems';
import { commentPageRoute } from './community-routes';
import { problemDetail, profile, signedIn, signedOut } from './fixtures';
import { ok, page } from './mock-api';

/** What the shell asks of an anonymous visitor. */
export const anonymousViewer = { 'GET /auth/me': signedOut };
/** A signed-in viewer: the session and the profile the account theme and the dock read. */
export const signedInViewer = (overrides: Parameters<typeof signedIn>[0] = {}) => ({
  'GET /auth/me': signedIn(overrides),
  'GET /profile': ok(profile()),
});
/** `GET /problems/:code` for one problem and its (empty) comments (add `GET /problems/<code>/editorial` yourself where a test opens that tab). */
export const problemPageRoutes = (detail: ProblemDetail = problemDetail()) => ({
  [`GET /problems/${encodeURIComponent(detail.code)}`]: ok(detail),
  ...commentPageRoute('problem', detail.code),
  /** The rail's "my submissions" of a signed-in viewer. */
  'GET /submissions': page([]),
});
