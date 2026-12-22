import { NO_VALUE } from './format';

/** The backend sends `null` for a system entry or a missing user. */
export const actorName = (actor: { username: string } | null): string =>
  actor === null ? NO_VALUE : actor.username;
