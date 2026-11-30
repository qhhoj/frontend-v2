<script setup lang="ts">
import { computed } from 'vue';
import type { ContestDetail } from '@/api/types/contests';
import type { ProblemDetail } from '@/api/types/problems';
import PageHeader from '@/components/ui/PageHeader.vue';
import AdminEditLink from '@/features/admin/edit-link/AdminEditLink.vue';
import { problemEditTarget } from '@/features/admin/edit-link/admin-edit-targets';
import type { ProblemSection } from '@/features/admin/edit-link/admin-edit-targets';
import { translate } from '@/i18n';
import { formatNumber } from '@/lib/format';
import { useLocaleStore } from '@/stores/locale.store';
import { useSessionStore } from '@/stores/session.store';
import ProblemMetaChips from './ProblemMetaChips.vue';
import { useContestProblem } from './use-contest-problem';

/**
 * The page header of a problem: crumbs (back on a phone), the title, the facts as chips (`ProblemMetaChips`), the solve
 * counts as the lead and the edit link; the tabs of the page go in the default slot. Keep `ProblemHeaderSkeleton.vue` in step.
 * `section`: the tab being read; the edit link opens its editor tab.
 */
const props = defineProps<{
  problem: ProblemDetail;
  isSignedIn: boolean;
  section?: ProblemSection;
  contest?: ContestDetail | null;
}>();
const session = useSessionStore();
const locale = useLocaleStore();
const { contestPoints } = useContestProblem(
  () => props.problem,
  () => props.contest,
);
/** Site-wide solve counts mean nothing inside the viewer's contest. */
const solves = computed(() =>
  contestPoints.value === null
    ? translate('problem.strip.solves', {
        rate: formatNumber(props.problem.acRate, locale.locale, 1),
        count: formatNumber(props.problem.userCount, locale.locale),
      })
    : null,
);
const crumbs = computed(() => [
  { label: translate('problems.title'), to: { name: 'problems' } },
  { label: props.problem.code, mono: true },
]);
const back = computed(() => ({
  to: { name: 'problems' },
  label: translate('problems.title'),
}));
</script>

<template>
  <div data-testid="problem-header">
    <PageHeader :title="problem.name" :crumbs="crumbs" :back="back" :lead="solves ?? undefined">
      <template #meta>
        <ProblemMetaChips :problem="problem" :is-signed-in="isSignedIn" :contest="contest" />
      </template>
      <template #actions>
        <AdminEditLink :to="problemEditTarget(session.user, props.problem, props.section)" />
      </template>
      <template v-if="$slots.default" #tabs><slot /></template>
    </PageHeader>
  </div>
</template>
