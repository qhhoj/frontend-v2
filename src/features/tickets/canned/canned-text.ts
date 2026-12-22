import type { TicketDetail } from '@/api/types/tickets';

/** @uiOnly what the placeholders of a canned reply become on this ticket. */
export interface CannedContext {
  creator: string;
  /** The problem name; null for a general ticket. */
  problem: string | null;
}

const NAME_PLACEHOLDER = '{tên}';
const PROBLEM_PLACEHOLDER = '{bài}';

/**
 * The SPA fills the placeholders, because the server stores them as written. A general ticket keeps
 * the problem placeholder.
 * The replacers are functions, so that `$&` in a name stays literal.
 */
export function fillPlaceholders(body: string, context: CannedContext): string {
  const named = body.replaceAll(NAME_PLACEHOLDER, () => context.creator);
  const problem = context.problem;
  return problem === null ? named : named.replaceAll(PROBLEM_PLACEHOLDER, () => problem);
}

/** After what is already typed, one blank line apart; an empty draft takes the text alone. */
export const appendToDraft = (draft: string, text: string) =>
  draft.trim() === '' ? text : `${draft.trimEnd()}\n\n${text}`;

export const cannedContextOf = (ticket: TicketDetail): CannedContext => ({
  creator: ticket.creator.username,
  problem: ticket.link.type === 'problem' ? ticket.link.title : null,
});
