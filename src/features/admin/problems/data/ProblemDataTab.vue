<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { uploadDataArchive } from '@/api/problem-data.api';
import type { ProblemData } from '@/api/types/problem-data';
import type { EditableProblem, ProblemEditingMeta } from '@/api/types/problem-editing';
import QueryState from '@/components/QueryState.vue';
import Card from '@/components/ui/Card.vue';
import Chip from '@/components/ui/Chip.vue';
import Disclosure from '@/components/ui/Disclosure.vue';
import StatusMark from '@/components/ui/StatusMark.vue';
import SkeletonBlock from '@/components/SkeletonBlock.vue';
import { translate } from '@/i18n';
import AdminStatus from '../../ui/AdminStatus.vue';
import AdminLeaveDialog from '../../ui/form/AdminLeaveDialog.vue';
import AdminSaveBar from '../../ui/form/AdminSaveBar.vue';
import { useDirtyGuard } from '../../ui/form/use-dirty-guard';
import { useEditorView } from '../../ui/form/use-editor-view';
import UploadButton from '@/components/ui/UploadButton.vue';
import { UPLOAD_LIMITS } from '../../ui/upload-limits';
import { useAdminMutation } from '../../ui/use-admin-mutation';
import { failureReasonOf } from '../failure-reason';
import ProblemPackageCard from '../package/ProblemPackageCard.vue';
import PolygonLinkPanel from '../polygon/PolygonLinkPanel.vue';
import CasesEditor from './CasesEditor.vue';
import CheckerSection from './CheckerSection.vue';
import DataArchiveCard from './DataArchiveCard.vue';
import DataFeedback from './DataFeedback.vue';
import DataSourceFiles from './DataSourceFiles.vue';
import { useKeepDataAnswer } from './problem-data.queries';
import CasesAutofill from './CasesAutofill.vue';
import CasesSummary from './CasesSummary.vue';
import { SINGLE_UPLOAD_MAX_BYTES } from './chunked-upload/chunk-plan';
import ChunkedUploadStatus from './chunked-upload/ChunkedUploadStatus.vue';
import { UPLOAD_CANCELLED, useChunkedUpload } from './chunked-upload/use-chunked-upload';
import { DATA_BASIC_FIELDS, dataAdvancedCount } from './data-views';
import { toDataForm } from './test-cases';
import { useDataForm } from './use-data-form';
import { pairArchiveFiles } from './zip-autofill';

/**
 * The checker's complaints, the Basic/Advanced switch, then per view: Basic has the archive (upload, tests from the zip,
 * the test count) and the checker type with the input/output method; Advanced has the Polygon link, the full package, the
 * source files, the checker and grader details and the test list. One save bar saves the judging form of both views.
 */
const props = defineProps<{ problem: EditableProblem; meta: ProblemEditingMeta }>();
const {
  query,
  form,
  saved,
  errors,
  dirtyCount,
  savedAt,
  badRowNumbers,
  markInvalid,
  save,
  discard,
  mutation,
} = useDataForm(() => props.problem.code);
const keepAnswer = useKeepDataAnswer(() => props.problem.code);
const isAutofillOpen = ref(false);
const isAutofillAfterUpload = ref(false);
const chunked = useChunkedUpload(
  () => props.problem.code,
  () => props.problem.id,
);
/**
 * An upload only stores the zip: the tests are made from it next, so that dialog opens at once when the zip has pairs.
 * A zip larger than one request goes in chunks (resumable in this tab); a smaller one in a single request.
 */
const archive = useAdminMutation({
  mutate: (file: File) =>
    file.size > SINGLE_UPLOAD_MAX_BYTES
      ? chunked.upload(file)
      : uploadDataArchive(props.problem.code, file),
  onDone: (saved: ProblemData) => {
    keepAnswer(saved);
    if (pairArchiveFiles(saved.archiveFiles).pairs.length === 0) return;
    isAutofillAfterUpload.value = true;
    isAutofillOpen.value = true;
  },
});
/** A cancel is the user's own doing: no refusal line for it. */
const archiveFailure = computed(() =>
  archive.failure.value?.code === UPLOAD_CANCELLED ? null : archive.failure.value,
);
/** Only the upload started on this problem is offered to resume here. */
const interruptedHere = computed(() =>
  chunked.interrupted.value?.code === props.problem.code ? chunked.interrupted.value : null,
);
/** Leaving drops a chunked upload, running or kept to resume, so it is asked about like an unsaved change. */
const { isLeaveOpen, leaveAnyway } = useDirtyGuard(
  () => dirtyCount.value > 0 || chunked.phase.value !== null || chunked.interrupted.value !== null,
);
function resumeArchive() {
  const file = interruptedHere.value?.file;
  if (file) void archive.run(file);
}
const blockedReason = computed(() =>
  badRowNumbers.value.length > 0
    ? translate('admin.problems.data.cases.badJsonRows', { rows: badRowNumbers.value.join(', ') })
    : undefined,
);
const FORM_ID = 'problem-data-form';
/** A row whose args box does not parse blocks the save like an error in the Advanced test list. */
const viewErrors = computed(() =>
  blockedReason.value ? { ...errors.value, cases: blockedReason.value } : errors.value,
);
const { t } = useI18n();
const { view, errorViews, showView, revealErrors } = useEditorView(
  () => viewErrors.value,
  DATA_BASIC_FIELDS,
);
const isAdvanced = computed(() => view.value === 'advanced');
/** The disclosure's open state is the URL's view, so a link or a reload opens the same state. */
const isAdvancedOpen = computed({
  get: () => isAdvanced.value,
  set: (open: boolean) => void showView(open ? 'advanced' : 'basic'),
});
/** The advanced blocks mount on the first open (the Polygon panel and the package card read from the server). */
const hasOpenedAdvanced = ref(isAdvanced.value);
watch(isAdvanced, (open) => {
  if (open) hasOpenedAdvanced.value = true;
});
const advancedCount = computed(() =>
  form.value && saved.value ? dataAdvancedCount(form.value, toDataForm(saved.value)) : 0,
);
/** One save for both views; an error in the view out of sight brings that view up. */
async function submit() {
  save();
  await revealErrors();
}
</script>

<template>
  <QueryState
    :loading="query.isPending.value"
    :error="query.error.value"
    @retry="() => void query.refetch()"
  >
    <template #skeleton>
      <SkeletonBlock data-skeleton-region="problem-data-card" class="h-40 w-full rounded-row" />
      <SkeletonBlock data-skeleton-region="problem-data-cases" class="h-96 w-full rounded-row" />
    </template>
    <div
      v-if="query.data.value && form"
      class="flex flex-col gap-4"
      :class="!isAdvanced && 'max-w-(--qa-form)'"
    >
      <AdminStatus
        v-if="problem.externalJudge"
        kind="queued"
        data-testid="external-judge-note"
        :text="$t('admin.externalJudge.dataNote', { oj: problem.externalJudge.oj })"
      />
      <DataFeedback :feedback="query.data.value.feedback" />
      <Card as="div" variant="flat">
        <DataArchiveCard :code="problem.code" :data="query.data.value">
          <template #upload>
            <UploadButton
              data-testid="upload-archive"
              :label="$t('admin.problems.uploads.archive.upload')"
              accept=".zip"
              :max-bytes="UPLOAD_LIMITS.archive"
              :is-pending="archive.isPending.value"
              @picked="archive.run"
            />
            <CasesAutofill
              v-model="form.cases"
              v-model:open="isAutofillOpen"
              v-model:after-upload="isAutofillAfterUpload"
              :archive-files="query.data.value.archiveFiles"
              :problem-points="problem.points"
              @invalid="markInvalid"
            />
          </template>
          <template #summary>
            <CasesSummary :cases="form.cases" />
          </template>
        </DataArchiveCard>
        <div v-if="chunked.phase.value || interruptedHere" class="px-4 pb-4 sm:px-5">
          <ChunkedUploadStatus
            :phase="chunked.phase.value"
            :done-bytes="chunked.doneBytes.value"
            :total-bytes="chunked.totalBytes.value"
            :chunk-number="chunked.chunkNumber.value"
            :chunk-count="chunked.chunkCount.value"
            :finishing="chunked.finishing.value"
            :interrupted-name="interruptedHere?.file.name ?? null"
            @cancel="chunked.cancel"
            @resume="resumeArchive"
          />
        </div>
        <div v-if="archiveFailure" class="px-4 pb-4 sm:px-5">
          <AdminStatus kind="refused" :text="failureReasonOf(archiveFailure)" />
        </div>
      </Card>
      <form :id="FORM_ID" data-testid="data-form" novalidate @submit.prevent="submit">
        <div class="flex min-w-0 flex-col gap-4">
          <Card
            as="fieldset"
            variant="flat"
            :disabled="mutation.isPending.value"
            class="m-0 flex min-w-0 flex-col p-0"
          >
            <CheckerSection
              v-model="form"
              view="basic"
              :code="problem.code"
              :data="query.data.value"
              :errors="errors"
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
            <div v-if="hasOpenedAdvanced" class="flex min-w-0 flex-col gap-4">
              <PolygonLinkPanel :code="problem.code" />
              <div class="grid gap-4 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] xl:items-start">
                <Card as="div" variant="flat"><ProblemPackageCard :code="problem.code" /></Card>
                <DataSourceFiles :code="problem.code" :data="query.data.value" />
              </div>
              <Card
                as="fieldset"
                variant="flat"
                :disabled="mutation.isPending.value"
                class="m-0 flex min-w-0 flex-col p-0"
              >
                <CheckerSection
                  v-model="form"
                  view="advanced"
                  :code="problem.code"
                  :data="query.data.value"
                  :errors="errors"
                />
                <CasesEditor
                  v-model="form.cases"
                  :data="query.data.value"
                  :errors="errors"
                  :problem-points="problem.points"
                  @invalid="markInvalid"
                />
              </Card>
            </div>
          </Disclosure>
        </div>
      </form>
      <AdminStatus
        v-if="mutation.failure.value"
        kind="refused"
        :text="failureReasonOf(mutation.failure.value)"
      />
      <AdminSaveBar
        data-testid="data-save-bar"
        :form="FORM_ID"
        :dirty-count="dirtyCount"
        :pending="mutation.isPending.value"
        :saved-at="savedAt"
        :blocked-reason="blockedReason"
        :save-label="$t('common.save')"
        @discard="discard"
      />
    </div>
  </QueryState>
  <AdminLeaveDialog v-model:visible="isLeaveOpen" :count="dirtyCount" @leave="leaveAnyway" />
</template>
