<script setup lang="ts">
import { STAFF_ICONS } from '@/features/admin/ui/staff-action-icons';
import { computed, ref, watch } from 'vue';
import { rejudgeContestProblem, rescoreContestProblem } from '@/api/contest-admin.api';
import type { EditableContest } from '@/api/types/contest-editing';
import ConfirmDialog from '@/components/ConfirmDialog.vue';
import { formatNumber } from '@/lib/format';
import { useLocaleStore } from '@/stores/locale.store';
import { usePermissions } from '@/stores/use-permissions';
import AdminStatus from '../../ui/AdminStatus.vue';
import { failureTextOf } from '../../ui/admin-errors';
import { CARD, INPUT, buttonClass } from '../../ui/controls';
import { needsPermissionText } from '../../ui/permission-text';
import { useAdminMutation } from '../../ui/use-admin-mutation';
import { canConfirmRejudge, useRejudgeCount } from '../../rejudge/use-rejudge-count';

/**
 * Rejudge or rescore one saved problem of the contest. The rejudge dialog first counts the matching submissions (a dry
 * run), so the editor sees how many will be queued and whether the bulk limit allows it, before confirming.
 */
const props = defineProps<{ contest: EditableContest }>();
const locale = useLocaleStore();
const { can } = usePermissions();
const problems = computed(() => props.contest.problems ?? []);
const selectedCode = ref(problems.value[0]?.code ?? '');
const includeLocked = ref(false);
const isRejudgeOpen = ref(false);
const canRejudge = computed(() => can('judge.rejudge_submission'));
const selected = computed(() => problems.value.find((entry) => entry.code === selectedCode.value));

const rejudgedCount = ref(0);
const {
  state: countState,
  count: countMatching,
  reset: resetCount,
} = useRejudgeCount((scope: { code: string; force: boolean }) =>
  rejudgeContestProblem(props.contest.key, scope.code, { dryRun: true, force: scope.force }),
);
const rejudge = useAdminMutation({
  mutate: () =>
    rejudgeContestProblem(props.contest.key, selectedCode.value, { force: includeLocked.value }),
  invalidates: () => [['submissions']],
  onSuccess: (result) => {
    rejudgedCount.value = result.count;
  },
  onDone: () => {
    isRejudgeOpen.value = false;
  },
});
const rescore = useAdminMutation({
  mutate: () => rescoreContestProblem(props.contest.key, selectedCode.value),
  invalidates: () => [['admin', 'contest-actions', props.contest.key]],
});

/** A dry run per open dialog, and again when the editor toggles locked submissions. */
function openRejudge() {
  rejudge.reset();
  isRejudgeOpen.value = true;
  countSelected();
}
function countSelected() {
  void countMatching({ code: selectedCode.value, force: includeLocked.value });
}
watch(includeLocked, () => isRejudgeOpen.value && countSelected());
watch(isRejudgeOpen, (isOpen) => !isOpen && resetCount());
/** A save on this tab can remove the selected problem or add the first one. */
watch(problems, (listed) => {
  if (!listed.some((entry) => entry.code === selectedCode.value))
    selectedCode.value = listed[0]?.code ?? '';
});
watch(selectedCode, () => {
  isRejudgeOpen.value = false;
  rejudge.reset();
  rescore.reset();
});

const rejudgeFailure = computed(() => {
  if (rejudge.failure.value) return failureTextOf(rejudge.failure.value);
  return countState.value.kind === 'failed' ? countState.value.text : '';
});
const count = (value: number) => formatNumber(value, locale.locale);
</script>

<template>
  <section data-testid="problem-ops" :class="[CARD, 'flex flex-col gap-3 p-5']">
    <h3 class="m-0 text-base font-semibold">
      {{ $t('admin.contestOps.problemOps.title') }}
    </h3>
    <p class="text-sm text-muted-foreground">{{ $t('admin.contestOps.problemOps.description') }}</p>
    <p v-if="problems.length === 0" class="text-sm text-muted-foreground">
      {{ $t('admin.contestOps.problemOps.noProblems') }}
    </p>
    <div v-else class="flex flex-wrap items-end gap-3">
      <div class="flex min-w-48 flex-1 flex-col gap-1.5 sm:max-w-sm">
        <label for="problem-ops-code" class="text-sm font-semibold">
          {{ $t('admin.contestOps.problemOps.problemLabel') }}
        </label>
        <select id="problem-ops-code" v-model="selectedCode" :class="INPUT">
          <option v-for="entry in problems" :key="entry.code" :value="entry.code">
            {{ entry.label }} · {{ entry.name }} ({{ entry.code }})
          </option>
        </select>
      </div>
      <button
        type="button"
        :class="buttonClass('secondary')"
        :aria-busy="rescore.isPending.value || undefined"
        @click="rescore.run(undefined)"
      >
        {{ $t('admin.contestOps.problemOps.rescore') }}
      </button>
      <button
        v-if="canRejudge"
        type="button"
        :class="buttonClass('secondary')"
        @click="openRejudge"
      >
        <component :is="STAFF_ICONS.rejudge" class="size-4 shrink-0" aria-hidden="true" />
        {{ $t('admin.contestOps.problemOps.rejudge') }}
      </button>
    </div>
    <p v-if="problems.length && !canRejudge" class="text-sm text-muted-foreground">
      {{ needsPermissionText('judge.rejudge_submission') }}
    </p>
    <AdminStatus
      v-if="rescore.isDone.value"
      kind="queued"
      :text="$t('admin.contestOps.problemOps.rescoreQueued', { code: selectedCode })"
    />
    <AdminStatus
      v-if="rejudge.isDone.value"
      kind="done"
      :text="
        $t('admin.contestOps.problemOps.rejudged', {
          count: count(rejudgedCount),
          code: selectedCode,
        })
      "
    />
    <AdminStatus
      v-if="rescore.failure.value"
      kind="refused"
      :text="failureTextOf(rescore.failure.value)"
    />

    <ConfirmDialog
      v-model:visible="isRejudgeOpen"
      :title="$t('admin.contestOps.problemOps.rejudgeTitle', { label: selected?.label ?? '' })"
      :confirm-label="$t('common.rejudge')"
      tone="neutral"
      :busy="rejudge.isPending.value"
      :can-confirm="canConfirmRejudge(countState)"
      @confirm="rejudge.run(undefined)"
    >
      <p class="text-muted-foreground" aria-live="polite">
        <template v-if="countState.kind === 'counting'">
          {{ $t('admin.contestOps.problemOps.counting') }}
        </template>
        <template v-else-if="countState.kind === 'ready'">
          {{
            $t('admin.contestOps.problemOps.willRejudge', {
              count: count(countState.count),
              code: selectedCode,
            })
          }}
        </template>
      </p>
      <p v-if="countState.kind === 'ready' && !countState.allowed" class="text-sm text-destructive">
        {{ needsPermissionText('judge.rejudge_submission_lot') }}
      </p>
      <label class="flex min-h-(--qh-control) items-center gap-2 text-sm">
        <input v-model="includeLocked" type="checkbox" class="size-5" />
        {{ $t('admin.contestOps.problemOps.includeLocked') }}
      </label>
      <template #error>
        <p v-if="rejudgeFailure" role="alert" class="text-sm text-destructive">
          {{ rejudgeFailure }}
        </p>
      </template>
    </ConfirmDialog>
  </section>
</template>
