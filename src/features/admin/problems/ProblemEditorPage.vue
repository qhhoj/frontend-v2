<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { ArrowUpRight, Check, Copy, Globe, Lightbulb, Lock, Minus, Users } from 'lucide-vue-next';
import { loadErrorOf } from '@/api/load-error';
import type { EditableProblem } from '@/api/types/problem-editing';
import QueryState from '@/components/QueryState.vue';
import SkeletonBlock from '@/components/SkeletonBlock.vue';
import { translate } from '@/i18n';
import { usePermissions } from '@/stores/use-permissions';
import AppButton from '@/components/ui/AppButton.vue';
import Chip from '@/components/ui/Chip.vue';
import type { ChipTone } from '@/components/ui/Chip.vue';
import type { MenuEntry } from '@/components/ui/Menu.vue';
import PageHeader from '@/components/ui/PageHeader.vue';
import AdminBit from '../shell/AdminBit.vue';
import { navCrumbsOf } from '../shell/admin-nav';
import AdminTabs from '../ui/AdminTabs.vue';
import ProblemSetupChecklist from './ProblemSetupChecklist.vue';
import { routeTabs } from '../ui/admin-tabs';
import { isNotFound } from '../ui/admin-errors';
import ProblemCloneDialog from './general/ProblemCloneDialog.vue';
import { useEditableProblemQuery, useProblemEditingMetaQuery } from './problem-editing.queries';
import { PROBLEM_TABS, problemTabComponent, problemTabOf } from './problem-tabs';
import { STATEMENT_SLOTS, writtenSlots } from './statements/statement-drafts';

const route = useRoute();
const { t } = useI18n();
const { can } = usePermissions();
const code = computed(() => String(route.params.code));
const problem = useEditableProblemQuery(code);
const meta = useProblemEditingMetaQuery();
const tab = computed(() => problemTabOf(route.name));
const body = computed(() => problemTabComponent(tab.value.id));
const isMissing = computed(() => isNotFound(loadErrorOf(problem)));
const canEdit = computed(() => Boolean(problem.data.value?.canEdit && problem.data.value.editor));
const canClone = computed(() => canEdit.value && can('judge.clone_problem'));
const isCloneOpen = ref(false);

/** The header's status chip: public (or shown to organization members only), a suggestion still under review, or private. */
function statusOf(detail: EditableProblem): { key: string; tone: ChipTone; icon: typeof Globe } {
  if (detail.isPublic && detail.isOrganizationPrivate) {
    return { key: 'members', tone: 'success', icon: Users };
  }
  if (detail.isPublic) return { key: 'public', tone: 'success', icon: Globe };
  if (detail.editor?.suggester) return { key: 'suggested', tone: 'warning', icon: Lightbulb };
  return { key: 'private', tone: 'neutral', icon: Lock };
}
const status = computed(() => (problem.data.value ? statusOf(problem.data.value) : null));
/** Which statements exist (a chip per slot, check or minus), so a missing translation shows before contest day. */
const written = computed(() => {
  const loaded = problem.data.value;
  if (!loaded?.editor) return [];
  const slots = writtenSlots(loaded);
  return STATEMENT_SLOTS.map((slot) => ({
    slot,
    isWritten: slots[slot],
    /** "Tiếng Việt: đã có", spoken in place of the chip's short code and icon. */
    spoken: translate(`admin.problems.statements.written.${slots[slot] ? 'yes' : 'no'}`, {
      slot: translate(`admin.problems.statements.slots.${slot}`),
    }),
  }));
});

/** The tabs stick to the top: a focused field or a section jumped to lands below them, never under them. */
const root = document.documentElement;
const previousPaddingTop = root.style.scrollPaddingTop;
onMounted(() => (root.style.scrollPaddingTop = '3.5rem'));
onBeforeUnmount(() => (root.style.scrollPaddingTop = previousPaddingTop));

/** The trail leads with the nav's group and screen, then the problem's code; below `md` the nearest link is the back link. */
const crumbs = computed(() => [...navCrumbsOf(route.path, t), { label: code.value, mono: true }]);
const back = computed(() => {
  const target = crumbs.value.filter((crumb) => 'to' in crumb && crumb.to).at(-1);
  if (!target?.to) return null;
  return {
    to: target.to,
    label: target.label,
    ariaLabel: t('admin.shell.backTo', { label: target.label }),
  };
});
const overflow = computed<MenuEntry[]>(() =>
  canClone.value
    ? [{ label: t('admin.problems.clone.open'), icon: Copy, run: () => (isCloneOpen.value = true) }]
    : [],
);

const retry = () => {
  void problem.refetch();
  void meta.refetch();
};
</script>

<template>
  <div class="flex flex-col gap-6">
    <p v-if="isMissing" role="alert" class="flex items-center gap-3">
      <AdminBit placement="refused" />{{ $t('admin.problems.notFound', { code }) }}
    </p>
    <QueryState
      v-else
      :loading="problem.isPending.value || meta.isPending.value"
      :error="loadErrorOf(problem, meta)"
      @retry="retry"
    >
      <template #skeleton>
        <SkeletonBlock
          data-skeleton-region="problem-editor-header"
          class="h-32 w-full rounded-row sm:h-20"
        />
        <SkeletonBlock data-skeleton-region="problem-editor-body" class="h-96 w-full rounded-row" />
      </template>
      <template v-if="problem.data.value && meta.data.value">
        <PageHeader
          :crumbs="crumbs"
          :back="back"
          :title="problem.data.value.name"
          :overflow="overflow"
        >
          <template #meta>
            <Chip v-if="status" :tone="status.tone" :icon="status.icon">
              {{ $t(`admin.problems.header.${status.key}`) }}
            </Chip>
            <ul
              v-if="written.length"
              data-testid="statement-slots"
              class="m-0 inline-flex list-none flex-wrap gap-1 p-0"
              :aria-label="$t('admin.problems.statements.written.label')"
            >
              <li v-for="item in written" :key="item.slot" :data-written-slot="item.slot">
                <Chip
                  :tone="item.isWritten ? 'success' : 'neutral'"
                  :icon="item.isWritten ? Check : Minus"
                >
                  <span aria-hidden="true">{{
                    $t(`admin.problems.statements.written.short.${item.slot}`)
                  }}</span>
                  <span class="sr-only">{{ item.spoken }}</span>
                </Chip>
              </li>
            </ul>
          </template>
          <template #actions>
            <AppButton :to="{ name: 'problem', params: { code } }">
              {{ $t('admin.problems.view') }}
              <template #icon><ArrowUpRight aria-hidden="true" class="size-4" /></template>
            </AppButton>
          </template>
        </PageHeader>
        <AdminTabs
          sticky
          :tabs="routeTabs(PROBLEM_TABS, { code })"
          :label="$t('admin.problems.tabsLabel')"
        />
        <ProblemSetupChecklist
          v-if="canEdit"
          :problem="problem.data.value"
          class="max-w-(--qa-form)"
        />
        <p v-if="!canEdit" role="alert" class="flex items-center gap-3">
          <AdminBit placement="forbidden" />{{ $t('admin.problems.cannotEdit', { code }) }}
        </p>
        <component
          :is="body"
          v-else-if="body"
          :key="code"
          :problem="problem.data.value"
          :meta="meta.data.value"
        />
        <p v-else class="text-muted-foreground">{{ $t('admin.shell.placeholder') }}</p>
        <ProblemCloneDialog v-if="canClone" v-model:visible="isCloneOpen" :code="code" />
      </template>
    </QueryState>
  </div>
</template>
