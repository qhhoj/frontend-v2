import type { ContestPatch } from '@/api/types/contest-editing';
import type { ContestFormatName } from '@/api/types/contests';
import { freezesInFormat } from '@/lib/board-freeze';

/** The contest fields whose change makes the backend rescore every participation (`scoringOf` in the editing service). */
const SCORING_FIELDS = [
  'formatName',
  'formatConfig',
  'startTime',
  'endTime',
  'frozenLastMinutes',
  'pointsPrecision',
  'problems',
] as const;

/**
 * Whether saving this PATCH over the saved contest queues a full contest rescore.
 * The backend counts a time limit only when it is added or removed.
 */
export const rescoresOn = (patch: ContestPatch, saved: { timeLimit: number | null }): boolean =>
  SCORING_FIELDS.some((field) => field in patch) ||
  (patch.timeLimit !== undefined && (patch.timeLimit === null) !== (saved.timeLimit === null));

export type FreezeState =
  | { kind: 'unsupported' }
  | { kind: 'off' }
  | { kind: 'scheduled'; at: Date }
  | { kind: 'frozen'; since: Date };

/**
 * The ranking freeze as a state (mirrors backend `frozenTime`): a format that never freezes, no window set, due at a time,
 * or on now. A freeze outlives the end of the contest until the window is set to 0.
 */
export function freezeStateOf(
  contest: {
    formatName: ContestFormatName;
    endTime: string;
    frozenLastMinutes: number;
  },
  now: number,
): FreezeState {
  if (!freezesInFormat(contest.formatName)) return { kind: 'unsupported' };
  if (contest.frozenLastMinutes <= 0) return { kind: 'off' };
  const at = new Date(Date.parse(contest.endTime) - contest.frozenLastMinutes * 60_000);
  return now >= at.getTime() ? { kind: 'frozen', since: at } : { kind: 'scheduled', at };
}

/** Lock state: submissions after `lockedAfter` are not rejudged. */
export const isLockedNow = (lockedAfter: string | null, now: number): boolean =>
  lockedAfter !== null && Date.parse(lockedAfter) <= now;
