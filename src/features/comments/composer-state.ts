import type { CommentPostBlockReason, CommentThreadPage } from '@/api/types/comments';
import { COMMENT_REPLY_WINDOW_MS } from '@/api/types/comments';

/** What sits where the composer goes: the composer, or the panel saying why there is none. */
export type ComposerState = 'ready' | 'signedOut' | 'needsSolved' | 'muted' | 'locked' | 'contest';

const STATE_OF_BLOCK: Record<CommentPostBlockReason, ComposerState> = {
  signed_out: 'signedOut',
  needs_solved: 'needsSolved',
  muted: 'muted',
  locked: 'locked',
  contest: 'contest',
};

/**
 * The backend's `postBlock` decides what a signed-in viewer gets. A signed-out viewer is not asked
 * to sign in on a locked page, because that would not help.
 */
export function composerStateOf(
  isSignedIn: boolean,
  page: Pick<CommentThreadPage, 'locked' | 'postBlock'>,
): ComposerState {
  if (!isSignedIn) return page.locked ? 'locked' : 'signedOut';
  return page.postBlock ? STATE_OF_BLOCK[page.postBlock.reason] : 'ready';
}

/**
 * A comment older than the reply window takes replies only from moderators
 * (`judge.change_comment`).
 */
export const canReplyTo = (createdAt: string, now: number, moderates: boolean): boolean =>
  moderates || now - Date.parse(createdAt) < COMMENT_REPLY_WINDOW_MS;
