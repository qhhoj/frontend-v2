import { onScopeDispose } from 'vue';
import type { ContestPhase } from '@/api/types/contests';
import { phaseAt } from '@/lib/contest-time';
import type { ContestTimes } from '@/lib/contest-time';
import { serverNow } from '@/lib/server-clock';

/** A countdown rounds down and the clock is good to a second: together up to two seconds before the server. */
const SERVER_CATCH_UP_MS = 2500;

/** The server still reports the phase the clock has left behind. */
export const lagsClock = (contest: (ContestTimes & { phase: ContestPhase }) | undefined) =>
  contest !== undefined && phaseAt(contest, serverNow()) !== contest.phase;

/** The reads to make when a phase ends on the clock: one now, and one more if `isBehind` still holds after a moment. */
export function usePhaseCatchUp(isBehind: () => boolean, reread: () => unknown) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  onScopeDispose(() => clearTimeout(timer));
  return () => {
    void reread();
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (isBehind()) void reread();
    }, SERVER_CATCH_UP_MS);
  };
}
