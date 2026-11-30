<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import type { EditableProblem, ProblemEditingMeta } from '@/api/types/problem-editing';
import { usePermissions } from '@/stores/use-permissions';
import Card from '@/components/ui/Card.vue';
import Chip from '@/components/ui/Chip.vue';
import Disclosure from '@/components/ui/Disclosure.vue';
import StatusMark from '@/components/ui/StatusMark.vue';
import AdminStatus from '../../ui/AdminStatus.vue';
import { failureTextOf } from '../../ui/admin-errors';
import AdminLeaveGuard from '../../ui/form/AdminLeaveGuard.vue';
import AdminSaveBar from '../../ui/form/AdminSaveBar.vue';
import AdminSectionNav from '../../ui/form/AdminSectionNav.vue';
import { useEditorView } from '../../ui/form/use-editor-view';
import ProblemDangerZone from '../lifecycle/ProblemDangerZone.vue';
import ProblemGeneralForm from './ProblemGeneralForm.vue';
import ProblemVisibilityCard from './ProblemVisibilityCard.vue';
import { PROBLEM_SECTION_IDS, problemSections } from './problem-sections';
import { problemAdvancedCount, PROBLEM_BASIC_FIELDS } from './problem-views';
import { useProblemForm } from './use-problem-form';

/**
 * One form, one save bar. The basics (code, name, limits) are a card of their own under "Hiện cho thí sinh", which saves on
 * its own. The rest ("Nâng cao") sits in a disclosure under it, closed by default and bound to `?view=advanced`; open, it adds
 * the danger zone and a section rail from 1280 px ("Đi tới mục" below). Attachments live on the Files tab, Polygon on the Data
 * tab, clone in the header's "Thêm" menu.
 */
const props = defineProps<{ problem: EditableProblem; meta: ProblemEditingMeta }>();
const { form, seed, dirtyCount, savedAt, save, discard, errors, mutation, changeMessage } =
  useProblemForm(
    () => props.problem,
    () => props.meta,
  );
const { t } = useI18n();
const { view, errorViews, revealErrors, showView } = useEditorView(
  () => errors.value,
  PROBLEM_BASIC_FIELDS,
);
const advancedCount = computed(() => problemAdvancedCount(form.value, seed.value, props.meta));
/** One save for both views; a refusal in the view out of sight brings that view up. */
async function submit() {
  await save();
  await revealErrors();
}
const { can } = usePermissions();
const canDelete = computed(() => can('judge.delete_problem'));
const sections = computed(() => problemSections(canDelete.value));
/** A refusal no field shows (a field error is already under its box) goes above the save bar. */
const pageFailure = computed(() =>
  mutation.failure.value && Object.keys(mutation.fieldErrors.value).length === 0
    ? failureTextOf(mutation.failure.value)
    : null,
);
const FORM_ID = 'problem-general-form';
const isAdvanced = computed(() => view.value === 'advanced');
/** The disclosure's open state is the URL's view, so a link or a reload opens the same state. */
const isAdvancedOpen = computed({
  get: () => isAdvanced.value,
  set: (open: boolean) => void showView(open ? 'advanced' : 'basic'),
});
</script>

<template>
  <div class="flex flex-col gap-6">
    <AdminSectionNav
      v-if="isAdvanced"
      :sections="sections"
      mode="select"
      class="max-w-xs xl:hidden"
    />
    <div
      class="grid gap-6"
      :class="
        isAdvanced
          ? 'xl:grid-cols-[minmax(0,var(--qa-form))_15rem] xl:items-start'
          : 'max-w-(--qa-form)'
      "
    >
      <div class="flex min-w-0 flex-col gap-6">
        <ProblemVisibilityCard :problem="problem" />
        <form :id="FORM_ID" novalidate @submit.prevent="submit">
          <fieldset
            :disabled="mutation.isPending.value"
            class="m-0 flex min-w-0 flex-col gap-2 p-0"
          >
            <Card as="div" variant="flat" class="flex min-w-0 flex-col">
              <ProblemGeneralForm
                v-model="form"
                v-model:change-message="changeMessage"
                view="basic"
                :meta="meta"
                :errors="errors"
                :suggester="problem.editor?.suggester ?? null"
                :is-suggestion-pending="!problem.isPublic"
                has-change-message
              />
            </Card>
            <Disclosure
              v-model:open="isAdvancedOpen"
              :label="t('admin.form.view.advanced')"
              data-testid="editor-view-advanced"
            >
              <template #summary>
                <Chip
                  v-if="advancedCount > 0"
                  size="sm"
                  class="font-mono tabular-nums"
                  data-testid="editor-view-advanced-count"
                  :aria-label="
                    t('admin.form.view.changedCount', { count: advancedCount }, advancedCount)
                  "
                >
                  {{ advancedCount }}
                </Chip>
                <StatusMark
                  v-if="errorViews.includes('advanced')"
                  tone="danger"
                  :label="t('admin.form.view.hasErrors')"
                />
              </template>
              <Card as="div" variant="flat" class="flex min-w-0 flex-col">
                <ProblemGeneralForm
                  v-model="form"
                  v-model:change-message="changeMessage"
                  view="advanced"
                  :meta="meta"
                  :errors="errors"
                  :suggester="problem.editor?.suggester ?? null"
                  :is-suggestion-pending="!problem.isPublic"
                  has-change-message
                />
              </Card>
            </Disclosure>
          </fieldset>
        </form>
        <div v-if="isAdvanced && canDelete" :id="PROBLEM_SECTION_IDS.danger">
          <ProblemDangerZone :code="problem.code" />
        </div>
      </div>
      <AdminSectionNav v-if="isAdvanced" :sections="sections" class="hidden xl:flex" />
    </div>
    <AdminStatus v-if="pageFailure" kind="refused" :text="pageFailure" />
    <AdminSaveBar
      data-testid="problem-save-bar"
      :form="FORM_ID"
      :dirty-count="dirtyCount"
      :pending="mutation.isPending.value"
      :saved-at="savedAt"
      @discard="discard"
    />
    <AdminLeaveGuard :dirty-count="dirtyCount" />
  </div>
</template>
