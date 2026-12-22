import type { RankingRow } from '@/api/types/contests';

const PODIUM_LAST_RANK = 3;

/**
 * Live participants only, ranked among themselves, because a virtual run never takes a podium
 * place. Every tied row is kept.
 */
export const podiumRows = (rows: readonly RankingRow[]): RankingRow[] => {
  const live = rows.filter((row) => row.virtual === 0 && row.rank !== null && !row.isDisqualified);
  let boardRank: number | null = null;
  let liveRank = 0;
  return live
    .map((row, index) => {
      if (row.rank !== boardRank) {
        boardRank = row.rank;
        liveRank = index + 1;
      }
      return { ...row, rank: liveRank };
    })
    .filter((row) => row.rank <= PODIUM_LAST_RANK);
};
