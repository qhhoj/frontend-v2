import type { ContestFormatName } from '@/api/types/contests';

/** Mirrors backend `FREEZE_FORMATS` (libs/contests contest-time): only these formats freeze their board. */
const FREEZE_FORMATS: readonly ContestFormatName[] = ['icpc', 'vnoj'];

/** Whether the format freezes its board at all (with a window set). */
export const freezesInFormat = (formatName: ContestFormatName): boolean =>
  FREEZE_FORMATS.includes(formatName);

/**
 * Mirrors the backend. The freeze outlives the end of the contest until an editor sets the window
 * to 0, so rating and replay stay refused until then.
 */
export const isBoardFrozen = (contest: {
  formatName: ContestFormatName;
  frozenLastMinutes: number;
}): boolean => freezesInFormat(contest.formatName) && contest.frozenLastMinutes > 0;
