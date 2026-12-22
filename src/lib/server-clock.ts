/**
 * The server's clock, taken from the `Date` header of API answers. A device with a wrong clock then
 * still switches contest phase with the server.
 * Until the first reading, the offset is 0.
 */
let offsetMs = 0;

/**
 * Half a second: the `Date` header is truncated to whole seconds, so the server's real time is on
 * average this much later.
 */
const HALF_SECOND_MS = 500;
/**
 * A reading is good to about half a second plus half the round trip: a smaller offset is
 * measurement error, not a wrong device clock, and is left at 0 so a correct device keeps its own
 * clock.
 */
const NOISE_MS = 1000;

/** Server time now, epoch ms; the device clock until the first reading arrives. */
export const serverNow = (): number => Date.now() + offsetMs;

/**
 * The server's `Date` has whole seconds, so it counts as half a second later, at the middle of the
 * round trip. An offset within the error counts as 0.
 */
export function clockOffsetOf(serverDate: number, sentAt: number, receivedAt: number): number {
  const offset = serverDate + HALF_SECOND_MS - (sentAt + receivedAt) / 2;
  return Math.abs(offset) < NOISE_MS ? 0 : Math.round(offset);
}

/**
 * Only a `no-store` answer counts, because a cached one has an old `Date`. Each reading replaces
 * the last, so a fixed device clock is followed.
 */
export function syncServerClock(
  headers: Headers,
  cache: RequestCache | undefined,
  sentAt: number,
  receivedAt = Date.now(),
): boolean {
  if (cache !== 'no-store' || Number(headers.get('Age') ?? 0) > 0) return false;
  const serverDate = Date.parse(headers.get('Date') ?? '');
  if (Number.isNaN(serverDate)) return false;
  offsetMs = clockOffsetOf(serverDate, sentAt, receivedAt);
  return true;
}

/** For tests: back to the device clock. */
export function resetServerClock(): void {
  offsetMs = 0;
}
