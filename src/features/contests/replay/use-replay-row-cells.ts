import { computed } from 'vue';
import type { Ref } from 'vue';
import type { RankingProblem } from '@/api/types/contests';
import { formatCumtime, rankingCell, totalScoreText } from '@/lib/ranking-cells';
import type { RankingCellView, RankingContext } from '@/lib/ranking-cells';
import type { BoardRow, ReplayBoard } from './replay-board';

/** What a row prints besides its rank and name. Reused (same object) while nothing it reads has changed. */
export interface ReplayRowCells {
  cells: { problemId: string; view: RankingCellView }[];
  score: string;
  cumtime: string;
  /**
   * The first-solve star needs no key: it depends only on when this row solved, and that changes
   * `revision`.
   */
  source: { revision: object; context: RankingContext };
}

function buildRowCells(
  row: BoardRow,
  problems: RankingProblem[],
  context: RankingContext,
): ReplayRowCells {
  return {
    cells: problems.map((problem) => ({
      problemId: problem.problemId,
      view: rankingCell(row.cells[problem.problemId], problem, row.id, context),
    })),
    score: totalScoreText(row.score, problems, context),
    cumtime: formatCumtime(context.formatName, row.cumtime, context.locale),
    source: { revision: row.revision, context },
  };
}

/** By value: a contest refetch makes a new context object with the same rules. */
const isSameContext = (left: RankingContext, right: RankingContext) =>
  left.formatName === right.formatName &&
  left.locale === right.locale &&
  left.pointsPrecision === right.pointsPrecision &&
  left.showsTime === right.showsTime;

const isSameSource = (kept: ReplayRowCells['source'], row: BoardRow, context: RankingContext) =>
  kept.revision === row.revision && isSameContext(kept.context, context);

/**
 * An unchanged row keeps its object between ticks, so the table's `v-memo` and `RankingCell` skip
 * it.
 */
export function useReplayRowCells(board: Ref<ReplayBoard>, context: Ref<RankingContext>) {
  let previous = new Map<string, ReplayRowCells>();
  return computed(() => {
    const next = new Map<string, ReplayRowCells>();
    const { problems, rows } = board.value;
    for (const row of rows) {
      const kept = previous.get(row.id);
      next.set(
        row.id,
        kept && isSameSource(kept.source, row, context.value)
          ? kept
          : buildRowCells(row, problems, context.value),
      );
    }
    previous = next;
    return next;
  });
}
