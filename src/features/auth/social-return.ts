import { returnNote } from './return-note';

/** The social callback lands on `/` with no return path. A note older than 10 minutes is from an abandoned attempt. */
const note = returnNote('qhhoj.social-return', 10 * 60_000, 'session');

/** Keeps the page the viewer came from, in place of any earlier attempt's. */
export function rememberSocialReturn(redirect: unknown): void {
  note.clear();
  note.keep(redirect);
}

/** Forgets an attempt that did not come back (a password sign-in, a sign-out): its path must not steer a later one. */
export const clearSocialReturn = note.clear;

/** The remembered path once, or `null`. */
export const takeSocialReturn = note.take;
