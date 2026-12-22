import type { CurrentParticipation } from '@/api/types/contests';

/** `participation.virtual`: 0 the live run, -1 a spectator, n ≥ 1 the nth virtual run. */
export type ParticipationKind = 'live' | 'virtual' | 'spectate';
export const participationKind = (virtual: number): ParticipationKind => {
  if (virtual < 0) return 'spectate';
  return virtual === 0 ? 'live' : 'virtual';
};

/**
 * The participation that is started and not over at `now`. The clock decides, because a finished
 * one stays cached until the next refetch.
 */
export function activeParticipation(
  current: CurrentParticipation | null | undefined,
  now: number,
): CurrentParticipation | null {
  if (!current || current.participation.isRegistered) return null;
  return Date.parse(current.participation.endTime) > now ? current : null;
}
