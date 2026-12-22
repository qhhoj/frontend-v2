import type { LocationQuery, LocationQueryRaw } from 'vue-router';
import type { TicketDetail, TicketListQuery, TicketPatch } from '@/api/types/tickets';
import { routeQueryFromFilters } from '@/features/tickets/ticket-filters';

/** `awaiting` = open tickets whose last word is not staff's: the staff triage view. */
export type QueueStatus = 'awaiting' | 'open' | 'closed' | 'all';

/** The keys of 8e's ticket-list URL format that filter the list (`?ticket=` only picks one ticket). */
const FILTER_KEYS = ['scope', 'open', 'awaiting', 'about', 'q', 'user', 'assignee'] as const;

/** Backend: `open=true` lists open tickets, `open=false` closed ones, and an unset flag lists both. */
const OPEN_FLAG: Record<QueueStatus, boolean | undefined> = {
  awaiting: true,
  open: true,
  closed: false,
  all: undefined,
};

export const statusOf = (query: TicketListQuery): QueueStatus => {
  if (query.awaiting === true) return 'awaiting';
  if (query.open === true) return 'open';
  return query.open === false ? 'closed' : 'all';
};

/** Switching status goes back to page 1: the other status has its own pages. */
export const withStatus = (query: TicketListQuery, status: QueueStatus): TicketListQuery => ({
  ...query,
  open: OPEN_FLAG[status],
  awaiting: status === 'awaiting' ? true : undefined,
  page: 1,
});

/**
 * A first visit shows staff the tickets awaiting a reply, and other setters the open tickets about
 * their problems. A filtered URL is left alone.
 */
export function seedQueueQuery(query: LocationQuery, isStaff = true): LocationQuery {
  const hasFilter = FILTER_KEYS.some((key) => key in query);
  if (hasFilter) return query;
  return {
    ...query,
    scope: 'all',
    open: '1',
    ...(isStaff ? { awaiting: '1' } : { about: 'mine' }),
  };
}

/**
 * When the filters write no key, `open=all` is added, so a reload does not apply the first-visit
 * filters again.
 */
export const queueLocation = (
  filters: TicketListQuery,
  ticketId: string | null,
): LocationQueryRaw => {
  const filterQuery = routeQueryFromFilters(filters);
  const hasFilter = FILTER_KEYS.some((key) => key in filterQuery);
  return {
    ...filterQuery,
    ...(hasFilter ? {} : { open: 'all' }),
    ...(ticketId ? { ticket: ticketId } : {}),
  };
};

/** The ticket shown beside the list: `?ticket=` is the only key that picks one. */
export const ticketIdOf = (query: LocationQuery): string | null => {
  const value = Array.isArray(query.ticket) ? query.ticket[0] : query.ticket;
  return value || null;
};

/** The backend's `TICKET_ASSIGNEES_MAX`. */
export const TICKET_ASSIGNEES_MAX = 20;

/** What the "Xử lý" section edits, as typed. */
export interface HandlingDraft {
  assignees: string;
  notes: string;
  title: string;
  problem: string;
}

/** Usernames typed separated by commas or spaces, each once; unlike the list filter, the limit is the backend's 20. */
export const assigneeNamesOf = (text: string): string[] => [
  ...new Set(text.split(/[\s,]+/).filter(Boolean)),
];

const sameNames = (left: string[], right: string[]) =>
  left.length === right.length && left.every((name, index) => name === right[index]);

/** The retitle and relink, only what differs from the ticket. A blank title or code keeps it. */
function movePatchOf(
  ticket: Pick<TicketDetail, 'title' | 'link'>,
  draft: HandlingDraft,
): TicketPatch {
  const patch: TicketPatch = {};
  const title = draft.title.trim();
  if (title && title !== ticket.title) patch.title = title;
  const code = draft.problem.trim();
  const linked = ticket.link.type === 'problem' ? ticket.link.key : null;
  if (code && code !== linked) patch.problem = code;
  return patch;
}

/**
 * The PATCH with only the fields that differ and that the viewer may change. Null when nothing
 * does.
 */
export function handlingPatchOf(
  ticket: Pick<TicketDetail, 'title' | 'link' | 'notes' | 'assignees' | 'can'>,
  draft: HandlingDraft,
): TicketPatch | null {
  const patch: TicketPatch = ticket.can.assign ? movePatchOf(ticket, draft) : {};
  const names = assigneeNamesOf(draft.assignees);
  const current = ticket.assignees.map((assignee) => assignee.username);
  if (ticket.can.assign && !sameNames(names, current)) patch.assignees = names;
  if (ticket.can.editNotes && draft.notes !== ticket.notes) patch.notes = draft.notes;
  return Object.keys(patch).length ? patch : null;
}

/** "Phiếu của tôi": the viewer is the only assignee filtered on. */
export const isMineOnly = (query: TicketListQuery, username: string) =>
  query.assignee.length === 1 && query.assignee[0] === username;

/** Turns "Phiếu của tôi" on (the viewer as the assignee filter) or off (no assignee filter), back to page 1. */
export const withMineOnly = (
  query: TicketListQuery,
  username: string,
  isOn: boolean,
): TicketListQuery => ({ ...query, assignee: isOn ? [username] : [], page: 1 });
