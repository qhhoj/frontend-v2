<script setup lang="ts">
import Card from '@/components/ui/Card.vue';
import type { ContestProblemStats } from '@/api/types/contests';
import { formatNumber } from '@/lib/format';
import { VERDICT_TONE_CLASSES } from '@/lib/verdicts';
import type { VerdictTone } from '@/lib/verdicts';
import { useLocaleStore } from '@/stores/locale.store';
import { useI18n } from 'vue-i18n';
import { RESULT_ORDER, RESULT_TONES, formatPercent, resultSegments } from './stats-summary';
import type { ResultCode } from './stats-summary';

const props = defineProps<{
  problems: ContestProblemStats[];
  /** Distinct solvers per problem id; a missing or null entry (ranking hidden from the viewer) draws a dash. */
  solverCounts: ReadonlyMap<string, number | null>;
}>();
const solversOf = (problem: ContestProblemStats) => {
  const solvers = props.solverCounts.get(problem.problemId);
  return solvers == null ? '—' : count(solvers);
};
/** Solid verdict fills for the stacked bar (no text sits on them); the chips keep the tinted tone classes. */
const SEGMENT_FILLS: Record<VerdictTone, string> = {
  ac: 'bg-verdict-ac',
  pc: 'bg-verdict-partial',
  wa: 'bg-verdict-wa',
  tle: 'bg-verdict-tle',
  rte: 'bg-verdict-rte',
  ce: 'bg-verdict-ce',
  pending: 'bg-verdict-pending',
};
const { t } = useI18n();
const locale = useLocaleStore();
const count = (value: number) => formatNumber(value, locale.locale);
/** Only the results that happened are listed, each with its name ("WA Sai kết quả 4"). */
const shownCodes = (problem: ContestProblemStats) =>
  RESULT_ORDER.filter((code) => problem.results[code] > 0);
const resultName = (code: ResultCode) =>
  code === 'ERR' ? t('contests.stats.resultErr') : t(`verdicts.${code}`);
</script>

<template>
  <section class="flex flex-col gap-2">
    <h2 class="section-title">
      {{ $t('contests.stats.problemTitle') }}
    </h2>
    <Card
      as="div"
      tabindex="0"
      role="region"
      :aria-label="$t('contests.stats.region')"
      class="overflow-x-auto focus-visible:-outline-offset-2"
    >
      <table data-testid="problem-results" class="w-full min-w-[720px] border-collapse">
        <thead>
          <tr class="text-left text-meta text-muted-foreground">
            <th scope="col" class="px-4 py-3 font-medium">
              {{ $t('contests.stats.columns.label') }}
            </th>
            <th scope="col" class="px-4 py-3 font-medium">
              {{ $t('contests.stats.columns.name') }}
            </th>
            <th scope="col" class="px-4 py-3 font-medium">
              {{ $t('contests.stats.columns.results') }}
            </th>
            <th scope="col" class="px-4 py-3 text-right font-medium">
              {{ $t('contests.stats.columns.solvers') }}
            </th>
            <th scope="col" class="px-4 py-3 text-right font-medium">
              {{ $t('contests.stats.columns.total') }}
            </th>
            <th scope="col" class="px-4 py-3 text-right font-medium">
              {{ $t('contests.stats.columns.acRate') }}
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="problem in problems" :key="problem.problemId" class="border-t border-border">
            <th
              scope="row"
              class="px-4 py-3 text-left text-subtitle leading-7 font-semibold tracking-tight"
            >
              {{ problem.label }}
            </th>
            <td class="px-4 py-3">
              <div class="font-medium">{{ problem.name }}</div>
              <div class="font-mono text-caption leading-4 text-muted-foreground">
                {{ problem.code }}
              </div>
            </td>
            <td class="px-4 py-3">
              <div
                aria-hidden="true"
                class="flex h-3 gap-px overflow-hidden rounded-pill bg-accent"
              >
                <span
                  v-for="segment in resultSegments(problem.results, problem.total)"
                  :key="segment.code"
                  :class="SEGMENT_FILLS[RESULT_TONES[segment.code]]"
                  :style="{ width: `${segment.share * 100}%` }"
                />
              </div>
              <ul v-if="shownCodes(problem).length" class="mt-2 flex flex-wrap gap-1.5">
                <li
                  v-for="code in shownCodes(problem)"
                  :key="code"
                  :class="[
                    'rounded-pill px-2 py-0.5 font-mono text-caption leading-4',
                    VERDICT_TONE_CLASSES[RESULT_TONES[code]],
                  ]"
                >
                  {{ code }} {{ resultName(code) }} {{ count(problem.results[code]) }}
                </li>
              </ul>
            </td>
            <td class="px-4 py-3 text-right font-mono">{{ solversOf(problem) }}</td>
            <td class="px-4 py-3 text-right font-mono">{{ count(problem.total) }}</td>
            <td class="px-4 py-3 text-right font-mono font-semibold">
              {{ formatPercent(problem.acRate, locale.locale) }}
            </td>
          </tr>
        </tbody>
      </table>
    </Card>
    <p class="px-1 text-caption leading-4 text-muted-foreground">
      {{ $t('contests.stats.errNote') }}
    </p>
  </section>
</template>
