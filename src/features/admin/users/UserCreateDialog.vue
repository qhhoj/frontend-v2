<script setup lang="ts">
import { computed, ref } from 'vue';
import type { OrganizationChip } from '@/api/types/admin-common';
import type { CreatedUser, NewUserRow } from '@/api/types/users-admin';
import { createUsers, USER_CREATE_BATCH } from '@/api/users-admin.api';
import { failureTextOf } from '../ui/admin-errors';
import { provideChipCommits } from '../ui/chip-commits';
import { useDirtyGuard } from '../ui/form/use-dirty-guard';
import { useAdminMutation } from '../ui/use-admin-mutation';
import AdminStatus from '../ui/AdminStatus.vue';
import OrganizationChips from '../ui/OrganizationChips.vue';
import ConfirmDialog from '@/components/ConfirmDialog.vue';
import Modal from '@/components/ui/Modal.vue';
import UploadButton from '@/components/ui/UploadButton.vue';
import { BUTTON } from '../ui/controls';
import CreatedUsersTable from './CreatedUsersTable.vue';
import NewUserFields from './NewUserFields.vue';
import { parseUserCsv, resultsCsv } from './user-csv';

/** Legacy admin "add user" and `batchadduser`: one account, or a CSV sent in requests of 100 rows. */
const visible = defineModel<boolean>('visible', { required: true });
const mode = ref<'single' | 'csv'>('single');
const single = ref<NewUserRow>({ username: '' });
const csvText = ref('');
const organization = ref<OrganizationChip[]>([]);
const results = ref<CreatedUser[]>([]);
/** A generated password is shown only here: true from its arrival until the results are downloaded. */
const hasUnsavedPasswords = ref(false);
const created = computed(() => results.value.filter((row) => row.status === 'created'));
const parsed = computed(() => parseUserCsv(csvText.value));
/** The file's rows without an account yet, so sending the file again only sends what is missing. */
const csvRows = computed(() => {
  const done = new Set(created.value.map((row) => row.username));
  return parsed.value.rows.filter((row) => !done.has(row.username));
});
const rows = computed(() => (mode.value === 'single' ? [single.value] : csvRows.value));
const canSubmit = computed(
  () => rows.value.length > 0 && rows.value.every((row) => row.username.trim() !== ''),
);

/** Requests run one after another, so the results keep the file's order; each batch shows as it lands, so a later failure never hides passwords already generated. */
async function sendAll(all: NewUserRow[]): Promise<void> {
  const organizationId = organization.value[0]?.id;
  results.value = created.value;
  for (let start = 0; start < all.length; start += USER_CREATE_BATCH) {
    const users = all.slice(start, start + USER_CREATE_BATCH);
    const answers = await createUsers({ users, organizationId });
    results.value.push(...answers);
    if (answers.some((row) => row.generatedPassword)) hasUnsavedPasswords.value = true;
  }
}
const create = useAdminMutation({
  mutate: sendAll,
  invalidates: () => [['admin', 'users']],
  onSuccess: () => {
    // A refused row stays in the form so its one wrong field can be fixed.
    if (mode.value === 'single' && results.value.at(-1)?.status === 'created')
      single.value = { username: '' };
  },
});
const commitChips = provideChipCommits();
async function submit() {
  if (canSubmit.value && (await commitChips())) await create.run(rows.value);
}
const refusal = computed(() => (create.failure.value ? failureTextOf(create.failure.value) : null));

const readFile = async (file: File) => {
  csvText.value = await file.text();
};
function download() {
  const url = URL.createObjectURL(new Blob([resultsCsv(results.value)], { type: 'text/csv' }));
  const link = Object.assign(document.createElement('a'), { href: url, download: 'accounts.csv' });
  link.click();
  // Revoked on the next tick: Safari aborts a download whose URL dies in the same tick.
  setTimeout(() => URL.revokeObjectURL(url), 0);
  hasUnsavedPasswords.value = false;
}

const guard = useDirtyGuard(() => hasUnsavedPasswords.value || create.isPending.value);
function requestClose() {
  if (hasUnsavedPasswords.value) guard.isLeaveOpen.value = true;
  else visible.value = false;
}
function closeAnyway() {
  guard.leaveAnyway();
  visible.value = false;
}
</script>

<template>
  <Modal
    :visible="visible"
    size="lg"
    :title="$t('admin.users.create.title')"
    :closable="!create.isPending.value"
    @update:visible="(open) => open || requestClose()"
  >
    <form class="flex flex-col gap-5" @submit.prevent="submit">
      <fieldset class="flex flex-wrap gap-2">
        <legend class="sr-only">{{ $t('admin.users.create.mode') }}</legend>
        <label
          v-for="option in ['single', 'csv'] as const"
          :key="option"
          class="inline-flex min-h-(--qh-control) cursor-pointer items-center gap-2 rounded-control border border-input px-4 text-sm font-medium has-[:checked]:bg-primary-soft has-[:checked]:text-primary-soft-foreground has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring"
        >
          <input v-model="mode" type="radio" :value="option" class="sr-only" />
          {{ $t(`admin.users.create.modes.${option}`) }}
        </label>
      </fieldset>
      <NewUserFields v-if="mode === 'single'" v-model="single" />
      <div v-else class="flex flex-col gap-3">
        <p class="text-sm text-muted-foreground">{{ $t('admin.users.create.csvHint') }}</p>
        <UploadButton
          :label="$t('admin.users.create.pickFile')"
          accept=".csv,text/csv"
          @picked="readFile"
        />
        <label for="create-csv" class="text-sm font-semibold">{{
          $t('admin.users.create.csvLabel')
        }}</label>
        <textarea
          id="create-csv"
          v-model="csvText"
          rows="6"
          spellcheck="false"
          class="w-full rounded-row border border-input bg-card px-3 py-2 font-mono text-base text-foreground"
          placeholder="username,fullname,email,password,invite"
        />
        <p class="text-sm" :class="parsed.problem ? 'text-destructive' : 'text-muted-foreground'">
          {{
            parsed.problem
              ? $t('admin.users.create.missingUsername')
              : $t('admin.users.create.rowCount', { count: rows.length })
          }}
        </p>
      </div>
      <OrganizationChips
        v-model="organization"
        :max="1"
        :label="$t('admin.users.create.organization')"
      />
      <button
        type="submit"
        :class="BUTTON.primary"
        class="self-start"
        :aria-disabled="!canSubmit || create.isPending.value || undefined"
        :aria-busy="create.isPending.value || undefined"
      >
        {{ $t('admin.users.create.submit', { count: rows.length }) }}
      </button>
      <AdminStatus v-if="refusal" kind="refused" :text="refusal" />
    </form>
    <section
      v-if="results.length"
      class="mt-6 flex flex-col gap-3"
      :aria-label="$t('admin.users.create.results.caption')"
    >
      <AdminStatus
        kind="security"
        :text="
          $t('admin.users.create.results.summary', {
            created: created.length,
            total: results.length,
          })
        "
      />
      <CreatedUsersTable :results="results" />
      <button type="button" :class="BUTTON.secondary" class="self-start" @click="download">
        {{ $t('admin.users.create.results.download') }}
      </button>
    </section>
  </Modal>
  <ConfirmDialog
    :visible="guard.isLeaveOpen.value"
    tone="danger"
    :title="$t('admin.users.create.results.closeTitle')"
    :body="$t('admin.users.create.results.closeBody')"
    :confirm-label="$t('common.close')"
    @update:visible="(open) => open || guard.stay()"
    @confirm="closeAnyway"
  />
</template>
