<script setup lang="ts">
import { Award, Check, Clock, Cpu } from 'lucide-vue-next';
import { computed } from 'vue';
import type { ContestDetail } from '@/api/types/contests';
import type { ProblemDetail } from '@/api/types/problems';
import Chip from '@/components/ui/Chip.vue';
import LimitChip from './LimitChip.vue';
import OwnResultChip from '@/features/contests/OwnResultChip.vue';
import { formatMemoryLimit, formatNumber, formatTimeLimit } from '@/lib/format';
import { tagToneOf } from '@/lib/tag-tone';
import { useLocaleStore } from '@/stores/locale.store';
import { problemTypeLabel } from './problem-type-label';
import { useContestProblem } from './use-contest-problem';
import { viewerStatusOf } from './viewer-status';

/**
 * The facts of the problem as the header's `#meta` chips, at every width (the facts card is gone): the group, the three
 * limits (each in its own ink), the file I/O names when the problem uses files, and the viewer's status. Inside the
 * viewer's contest the points are the contest's and the status is the viewer's own cell. The chips of a status say
 * something (solved, tried); the rest are facts.
 */
const props = defineProps<{
  problem: ProblemDetail;
  isSignedIn: boolean;
  contest?: ContestDetail | null;
}>();
const { contestProblem, ownContext, contestPoints } = useContestProblem(
  () => props.problem,
  () => props.contest,
);
const locale = useLocaleStore();
const status = computed(() => viewerStatusOf(props.problem.viewerStatus));
const points = computed(() => formatNumber(props.problem.points, locale.locale, 2, false));
const io = computed(() => props.problem.io);
</script>

<template>
  <span class="font-mono [overflow-wrap:anywhere] md:hidden">{{ problem.code }}</span>
  <Chip
    v-if="problem.group"
    data-testid="problem-group-chip"
    :tone="tagToneOf(problem.group.name)"
    >{{ problemTypeLabel(problem.group) }}</Chip
  >
  <Chip v-if="problem.externalJudge" data-testid="external-judge-badge">{{
    $t('problem.externalJudge', { oj: problem.externalJudge.oj })
  }}</Chip>
  <LimitChip kind="time" :icon="Clock" :title="$t('problem.limits.time')">
    <span class="tabular-nums">{{ formatTimeLimit(problem.timeLimit) }}</span>
  </LimitChip>
  <LimitChip kind="memory" :icon="Cpu" :title="$t('problem.limits.memory')">
    <span class="tabular-nums">{{ formatMemoryLimit(problem.memoryLimit) }}</span>
  </LimitChip>
  <LimitChip kind="points" :icon="Award" :title="$t('problem.limits.points')">
    <span class="tabular-nums">{{ contestPoints ?? points }}</span>
    <template v-if="contestPoints === null && problem.partial">
      · {{ $t('problem.strip.partial') }}</template
    >
  </LimitChip>
  <Chip v-if="io.mode === 'file'" data-testid="strip-io" :title="$t('problem.rail.facts.io')">
    <span>{{ io.inputFile }} / {{ io.outputFile }}</span>
  </Chip>
  <OwnResultChip
    v-if="contestProblem && ownContext"
    data-testid="strip-own-result"
    :problem="contestProblem"
    :context="ownContext"
    inline
  />
  <Chip
    v-else-if="isSignedIn"
    data-testid="strip-status"
    :tone="status.chip"
    :icon="problem.viewerStatus === 'solved' ? Check : undefined"
    >{{ $t(status.key) }}</Chip
  >
</template>
