<script setup lang="ts">
import Chip from '@/components/ui/Chip.vue';
import UserLink from '@/components/UserLink.vue';
import RankColumnHeader from '@/components/RankColumnHeader.vue';
import { Star } from '@lucide/vue';
import { computed, ref } from 'vue';
import { focusTableRow } from '@/lib/focus-table-row';
import { medalClass } from '@/lib/medal';
import { useMotionAllowed } from '@/lib/use-motion-allowed';
import type { Ranking, RankingProblem, RankingRow } from '@/api/types/contests';
import ScrollRegion from '@/components/ScrollRegion.vue';
import { deltaToneClass, formatDelta } from '@/lib/rating-delta';
import {
  formatCumtime,
  isPenaltyFormat,
  rankingCell,
  showsCumtime,
  totalScoreText,
} from '@/lib/ranking-cells';
import type { RankingContext } from '@/lib/ranking-cells';
import RankingCell from './RankingCell.vue';
import RankingProblemHeader from './RankingProblemHeader.vue';
import {
  PROBLEM_COLUMN_REM,
  phoneMinWidthRem,
  RANK_COLUMN_REM,
  RATING_COLUMN_REM,
  SCORE_COLUMN_REM,
  TIME_COLUMN_REM,
  tableMinWidthRem,
} from './ranking-columns';

const props = defineProps<{
  ranking: Ranking;
  rows: RankingRow[];
  context: RankingContext;
  viewerId: string | null;
  /** Cells link to the contest's submissions of that user and problem; absent on boards that cannot (replay). */
  contestKey?: string;
  /** The viewer may only see own submissions (backend narrows the list), so only their own row links. */
  ownSubmissionsOnly?: boolean;
}>();
/** Rank and name stay while the problem columns scroll (the rank column is `RANK_COLUMN_REM` = 5 rem = `left-20`). */
const RANK_STICKY = 'sticky left-0 z-10 bg-card';
/**
 * Name sticks next to the rank at every width; below `sm` the score is printed under it and the
 * score column is hidden.
 */
const NAME_STICKY = 'sticky left-20 z-10 bg-card';
/** The viewer's row keeps its tint over the opaque sticky cells. */
const stickyBackground = (row: RankingRow) =>
  row.user.id === props.viewerId ? 'bg-linear-to-b from-primary-soft to-primary-soft' : '';
const penalty = computed(() => isPenaltyFormat(props.context.formatName));
const root = ref<HTMLElement | null>(null);
const isMotionAllowed = useMotionAllowed();
/** Focuses a participation's name cell ("Về hàng của tôi"); false when the row is not shown. */
const focusRow = (participationId: string) =>
  focusTableRow(root.value, participationId, isMotionAllowed.value);
defineExpose({ focusRow });
const hasVirtualRows = computed(() => props.rows.some((row) => row.virtual > 0));
const cellsOf = (row: RankingRow) =>
  props.ranking.problems.map((problem) => ({
    problemId: problem.problemId,
    to: submissionsLink(row, problem),
    view: rankingCell(row.cells[problem.problemId], problem, row.participationId, props.context),
  }));
/** Contest submissions of one user (and problem); undefined where the viewer may not see them. */
const submissionsLink = (row: RankingRow, problem?: RankingProblem) => {
  if (!props.contestKey) return undefined;
  if (props.ownSubmissionsOnly && row.user.id !== props.viewerId) return undefined;
  return {
    name: 'contest-submissions',
    params: { key: props.contestKey },
    query: { user: row.user.username, problem: problem?.code },
  };
};
const LEGEND = [
  'ranking.legend.solved',
  'ranking.legend.failed',
  'ranking.legend.pending',
] as const;
const POINTS_LEGEND = [
  'ranking.legend.fullPoints',
  'ranking.legend.partialPoints',
  'ranking.legend.zeroPoints',
  'ranking.legend.notAttempted',
] as const;
/** Points boards put the cumulative time under the score; penalty boards keep Score and Penalty. */
const hasCombinedScore = computed(
  () => !penalty.value && props.context.showsTime && showsCumtime(props.context.formatName),
);
const hasTimeColumn = computed(() => penalty.value && showsCumtime(props.context.formatName));
/** Rated contests carry each row's rating change once the ratings are applied. */
const hasRatingColumn = computed(() => props.ranking.rows.some((row) => row.ratingChange));
const ratingRem = computed(() => (hasRatingColumn.value ? RATING_COLUMN_REM : 0));
/** Table min-widths as CSS variables: the phone one has no score column and a capped name column. */
const widthVars = computed(() => ({
  '--board-min': `${tableMinWidthRem(props.ranking.problems.length, hasTimeColumn.value) + ratingRem.value}rem`,
  '--board-min-phone': `${phoneMinWidthRem(props.ranking.problems.length) + ratingRem.value}rem`,
}));
/** The phone's line under the name: the score, and the penalty where the board has its own penalty column. */
const phoneScoreText = (row: RankingRow) => {
  if (row.isDisqualified) return '—';
  const score = totalScoreText(row.score, props.ranking.problems, props.context);
  if (!hasTimeColumn.value) return score;
  return `${score} · ${formatCumtime(props.context.formatName, row.cumtime, props.context.locale)}`;
};
const scoreHeaderKey = computed(() =>
  hasCombinedScore.value ? 'ranking.columns.scoreTime' : 'ranking.columns.score',
);
</script>

<template>
  <div ref="root" class="contents">
    <ScrollRegion :label="$t('ranking.scrollRegion')" :hint="$t('ranking.scrollHint')">
      <table
        class="w-full min-w-(--board-min-phone) table-fixed border-collapse sm:min-w-(--board-min)"
        :style="widthVars"
      >
        <colgroup>
          <col :style="{ width: `${RANK_COLUMN_REM}rem` }" />
          <col />
          <col class="max-sm:hidden" :style="{ width: `${SCORE_COLUMN_REM}rem` }" />
          <col
            v-if="hasTimeColumn"
            class="max-sm:hidden"
            :style="{ width: `${TIME_COLUMN_REM}rem` }"
          />
          <col v-if="hasRatingColumn" :style="{ width: `${RATING_COLUMN_REM}rem` }" />
          <col
            v-for="problem in ranking.problems"
            :key="problem.problemId"
            :style="{ width: `${PROBLEM_COLUMN_REM}rem` }"
          />
        </colgroup>
        <caption class="sr-only">
          {{
            $t('pages.ranking')
          }}
        </caption>
        <thead>
          <tr class="text-center text-meta text-muted-foreground">
            <th scope="col" :class="[RANK_STICKY, 'w-14 px-3 py-4 text-right font-medium']">
              <RankColumnHeader :label="$t('ranking.columns.rank')" />
            </th>
            <th scope="col" :class="[NAME_STICKY, 'px-2.5 py-4 text-left font-medium']">
              {{ $t('ranking.columns.user') }}
            </th>
            <th scope="col" class="px-2.5 py-4 font-medium max-sm:hidden">
              {{ $t(scoreHeaderKey) }}
            </th>
            <th v-if="hasTimeColumn" scope="col" class="px-2.5 py-4 font-medium max-sm:hidden">
              {{ $t('ranking.columns.penalty') }}
            </th>
            <th v-if="hasRatingColumn" scope="col" class="px-2.5 py-4 font-medium">
              {{ $t('ranking.columns.ratingChange') }}
            </th>
            <th
              v-for="problem in ranking.problems"
              :key="problem.problemId"
              scope="col"
              class="px-1.5 py-4 font-semibold text-foreground"
            >
              <RankingProblemHeader :problem="problem" :contest-key="contestKey" />
            </th>
          </tr>
        </thead>
        <!-- A poll keeps the objects of unchanged rows, so only the rows that moved render.
             `context` has the locale. -->
        <tbody class="font-mono text-sm tabular-nums">
          <tr
            v-for="row in rows"
            :key="row.participationId"
            v-memo="[
              row,
              ranking.problems,
              context,
              viewerId,
              contestKey,
              ownSubmissionsOnly,
              hasRatingColumn,
            ]"
            :data-row-id="row.participationId"
            class="border-t border-border text-center"
            :class="{ 'bg-primary-soft': row.user.id === viewerId }"
          >
            <td
              class="w-14 px-3 py-2.5 text-right"
              :class="[
                RANK_STICKY,
                stickyBackground(row),
                row.rank && !row.isDisqualified ? medalClass(row.rank) : '',
              ]"
            >
              {{ row.isDisqualified ? '—' : (row.rank ?? '—') }}
            </td>
            <th
              scope="row"
              tabindex="-1"
              class="overflow-hidden px-2.5 py-2.5 text-left font-body"
              :class="[NAME_STICKY, stickyBackground(row)]"
            >
              <span class="flex items-center gap-2">
                <UserLink
                  :username="row.user.username"
                  :rating="row.user.rating"
                  :to="submissionsLink(row)"
                />
                <Chip v-if="row.virtual > 0">{{ $t('ranking.virtual') }}</Chip>
                <Chip v-if="row.user.id === viewerId" tone="accent">{{ $t('common.you') }}</Chip>
                <Chip v-if="row.isDisqualified" tone="danger">{{
                  $t('ranking.disqualified')
                }}</Chip>
              </span>
              <span class="mt-0.5 block font-mono text-sm font-bold tabular-nums sm:hidden">{{
                phoneScoreText(row)
              }}</span>
            </th>
            <td class="font-bold max-sm:hidden">
              <template v-if="row.isDisqualified">—</template>
              <template v-else>{{ totalScoreText(row.score, ranking.problems, context) }}</template>
              <small
                v-if="hasCombinedScore && !row.isDisqualified"
                class="block text-tiny font-medium text-muted-foreground"
                >{{ formatCumtime(context.formatName, row.cumtime, context.locale) }}</small
              >
            </td>
            <td v-if="hasTimeColumn" class="max-sm:hidden">
              {{
                row.isDisqualified
                  ? '—'
                  : formatCumtime(context.formatName, row.cumtime, context.locale)
              }}
            </td>
            <td
              v-if="hasRatingColumn"
              data-testid="rating-change"
              class="px-2.5 whitespace-nowrap"
              :class="deltaToneClass(row.ratingChange?.delta ?? null)"
            >
              <template v-if="!row.ratingChange">—</template>
              <template v-else-if="row.ratingChange.delta === null">{{
                row.ratingChange.rating
              }}</template>
              <template v-else
                >{{ formatDelta(row.ratingChange.delta) }} → {{ row.ratingChange.rating }}</template
              >
            </td>
            <RankingCell
              v-for="cell in cellsOf(row)"
              :key="cell.problemId"
              :view="cell.view"
              :to="cell.to"
            />
          </tr>
        </tbody>
      </table>
    </ScrollRegion>
    <p
      v-if="!rows.length && ranking.rows.length"
      role="status"
      data-testid="ranking-no-match"
      class="border-t border-border px-5 py-6 text-center text-muted-foreground"
    >
      {{ $t('ranking.noMatch') }}
    </p>
    <ul
      v-if="penalty"
      class="flex flex-wrap gap-x-4.5 gap-y-2 border-t border-border px-5 py-3.5 text-meta text-muted-foreground"
    >
      <li class="flex items-center gap-1.5">
        <span
          data-testid="first-solve-swatch"
          class="inline-flex size-5 items-center justify-center rounded-cell bg-first-solve text-first-solve-text"
          ><Star class="size-3"
        /></span>
        {{ $t('ranking.legend.firstSolve') }}
      </li>
      <li v-for="key in LEGEND" :key="key">{{ $t(key) }}</li>
      <li v-if="hasVirtualRows">{{ $t('ranking.virtualLegend') }}</li>
    </ul>
    <ul
      v-else
      class="flex flex-wrap gap-x-4.5 gap-y-2 border-t border-border px-5 py-3.5 text-meta text-muted-foreground"
    >
      <li v-if="context.showsTime" class="flex items-center gap-1.5">
        <span
          class="inline-flex size-5 items-center justify-center rounded-cell bg-first-solve text-first-solve-text"
          ><Star class="size-3" aria-hidden="true"
        /></span>
        {{ $t('ranking.legend.firstPoints') }}
      </li>
      <li v-for="key in POINTS_LEGEND" :key="key">{{ $t(key) }}</li>
      <li v-if="hasVirtualRows">{{ $t('ranking.virtualLegend') }}</li>
    </ul>
  </div>
</template>
