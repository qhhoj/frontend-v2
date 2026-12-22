<script setup lang="ts">
import { computed, ref } from 'vue';
import { putEditorial } from '@/api/problem-editing.api';
import type { UserChip } from '@/api/types/admin-common';
import type {
  EditableProblem,
  EditorialDraftBody,
  ProblemEditingMeta,
} from '@/api/types/problem-editing';
import { translate } from '@/i18n';
import AdminStatus from '../../ui/AdminStatus.vue';
import Card from '@/components/ui/Card.vue';
import { provideChipCommits } from '../../ui/chip-commits';
import AdminCheckbox from '../../ui/form/AdminCheckbox.vue';
import AdminDateTimeField from '../../ui/form/AdminDateTimeField.vue';
import { provideDateValidity } from '@/components/ui/date-validity';
import AdminLeaveGuard from '../../ui/form/AdminLeaveGuard.vue';
import AdminSaveBar from '../../ui/form/AdminSaveBar.vue';
import { normalizeNewlines, sentText, useDirtyForm } from '../../ui/form/dirty-form';
import { useSeededDraft } from '../../ui/form/seeded-draft';
import MarkdownField from '../../ui/MarkdownField.vue';
import { useAdminMutation } from '../../ui/use-admin-mutation';
import UsernameChips from '../../ui/UsernameChips.vue';
import { failureReasonOf } from '../failure-reason';
import { PUBLIC_PROBLEMS_KEY } from '../problem-editing.queries';
import { markdownError } from '../statements/statement-drafts';

interface EditorialForm {
  isPublic: boolean;
  /** ISO instant; null = publish from the moment it is saved. */
  publishOn: string | null;
  authors: UserChip[];
  content: string;
}

/** Public flag and release time on one row, authors, then the Markdown with its preview; one save bar. */
const props = defineProps<{ problem: EditableProblem; meta: ProblemEditingMeta }>();
type StoredEditorial = NonNullable<EditableProblem['editor']>['solution'];
const formOf = (stored: StoredEditorial | undefined): EditorialForm => ({
  isPublic: stored?.isPublic ?? false,
  publishOn: stored?.publishOn ?? null,
  authors: (stored?.authors ?? []).map(({ id, username }) => ({ id, username })),
  content: normalizeNewlines(stored?.content ?? ''),
});
const { draft, dirtyCount, discard, commit } = useDirtyForm<EditorialForm>(
  formOf(props.problem.editor!.solution),
);
/** The content as stored (maybe `\r\n`): sent back while the edit leaves it unchanged. */
let storedContent = props.problem.editor!.solution?.content ?? '';
/** A clean form follows the stored editorial, so a later save never sends back what someone else changed meanwhile. */
const { target } = useSeededDraft(() => props.problem, {
  idOf: (stored) => stored.code,
  routeParam: 'code',
  isDirty: () => dirtyCount.value > 0,
  refill: (stored) => {
    storedContent = stored.editor?.solution?.content ?? '';
    commit(formOf(stored.editor?.solution));
  },
});
const contentError = computed(() => markdownError(draft.value.content));
const savedAt = ref<Date | null>(null);
const { hasUnreadableDate, resetDates } = provideDateValidity();
const discardAll = () => {
  discard();
  resetDates();
};

const mutation = useAdminMutation({
  mutate: ({ code, body }: { code: string; body: EditorialDraftBody }) => putEditorial(code, body),
  invalidates: ({ code }) => [['admin', 'problem', code], PUBLIC_PROBLEMS_KEY],
  successText: () => translate('admin.problems.editorial.savedToast'),
  onSuccess: () => (savedAt.value = new Date()),
});

const commitChips = provideChipCommits();
/** The editorial goes to the problem the form was filled from, and nowhere while the page shows another one. */
async function save() {
  if (!(await commitChips())) return;
  const code = target();
  if (!code || contentError.value || hasUnreadableDate.value || dirtyCount.value === 0) return;
  const sent = { ...draft.value, authors: [...draft.value.authors] };
  const content = sentText(sent.content, storedContent);
  const body = {
    isPublic: sent.isPublic,
    publishOn: sent.publishOn ?? new Date().toISOString(),
    authors: sent.authors.map((chip) => chip.id),
    content,
  };
  await mutation.run({ code, body });
  if (!mutation.isDone.value) return;
  storedContent = content;
  commit({ ...sent, publishOn: body.publishOn });
}
</script>

<template>
  <form class="flex flex-col gap-4" novalidate @submit.prevent="save">
    <fieldset
      :disabled="mutation.isPending.value"
      class="m-0 flex min-w-0 flex-col gap-4 border-0 p-0"
    >
      <Card as="div" variant="flat" padding="md" class="flex flex-col gap-5">
        <div class="grid gap-4 md:grid-cols-2 md:items-start">
          <AdminCheckbox
            v-model="draft.isPublic"
            class="md:mt-7"
            input-id="editorial-isPublic"
            :label="$t('admin.problems.editorial.public')"
            :description="$t('admin.problems.editorial.publicHint')"
          />
          <AdminDateTimeField
            v-model="draft.publishOn"
            input-id="editorial-publishOn"
            :label="$t('admin.problems.editorial.publishOn')"
            :hint="$t('admin.problems.editorial.publishOnHint')"
          />
        </div>
        <UsernameChips
          v-model="draft.authors"
          class="max-w-xl"
          :label="$t('admin.problems.editorial.authors')"
        />
      </Card>
      <Card as="div" variant="flat" padding="md">
        <MarkdownField
          v-model="draft.content"
          :label="$t('admin.problems.editorial.content')"
          preview-style="solution"
          :error="contentError"
        />
      </Card>
    </fieldset>
    <AdminStatus
      v-if="mutation.failure.value"
      kind="refused"
      :text="failureReasonOf(mutation.failure.value)"
    />
    <AdminSaveBar
      data-testid="editorial-save-bar"
      :dirty-count="dirtyCount"
      :pending="mutation.isPending.value"
      :saved-at="savedAt"
      :save-label="$t('common.save')"
      @discard="discardAll"
    />
    <AdminLeaveGuard :dirty-count="dirtyCount" />
  </form>
</template>
