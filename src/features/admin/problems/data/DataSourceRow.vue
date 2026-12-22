<script setup lang="ts">
import { computed, ref } from 'vue';
import { deleteDataFile, problemDataFileUrl, uploadDataSource } from '@/api/problem-data.api';
import type { DataFileKind, ProblemData } from '@/api/types/problem-data';
import ConfirmDialog from '@/components/ConfirmDialog.vue';
import AdminStatus from '../../ui/AdminStatus.vue';
import { failureReasonOf } from '../failure-reason';
import { acceptOfExtensions, SOURCE_EXTENSIONS, SOURCE_MAX_BYTES } from '../limits';
import type { UploadableSource } from '../limits';
import { Trash2 } from 'lucide-vue-next';
import { iconButtonClass } from '../../ui/controls';
import UploadButton from '@/components/ui/UploadButton.vue';
import { useAdminMutation } from '../../ui/use-admin-mutation';
import { useKeepDataAnswer } from './problem-data.queries';

/** A source file of the problem (checker, interactor, grader, header): upload or replace it, see its stored name, delete it. A generator can only be deleted: the judge runs none. */
const props = defineProps<{
  code: string;
  kind: DataFileKind;
  label: string;
  storedName: string | null;
}>();
const keepAnswer = useKeepDataAnswer(() => props.code);
const isConfirmShown = ref(false);

const upload = useAdminMutation({
  mutate: ({ kind, file }: { kind: UploadableSource; file: File }) =>
    uploadDataSource(props.code, kind, file),
  onDone: keepAnswer,
});
const isUploadable = (kind: DataFileKind): kind is UploadableSource => kind in SOURCE_EXTENSIONS;
const uploadKind = computed(() => (isUploadable(props.kind) ? props.kind : null));
const remove = useAdminMutation({
  mutate: (kind: DataFileKind) => deleteDataFile(props.code, kind),
  onDone: (saved: ProblemData) => {
    keepAnswer(saved);
    isConfirmShown.value = false;
  },
});
</script>

<template>
  <li
    :data-testid="`source-${kind}`"
    class="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:gap-4 sm:px-5"
  >
    <div class="min-w-0 flex-1">
      <p class="text-sm font-semibold">{{ label }}</p>
      <p class="truncate text-sm">
        <a
          v-if="storedName"
          :href="problemDataFileUrl(code, storedName)"
          class="font-mono text-primary-text hover:underline"
          >{{ storedName }}</a
        >
        <span v-else class="text-muted-foreground">{{
          $t('admin.problems.uploads.sources.none')
        }}</span>
      </p>
    </div>
    <div class="flex items-center gap-1">
      <UploadButton
        v-if="uploadKind"
        :data-testid="`upload-${uploadKind}`"
        :label="
          storedName
            ? $t('admin.problems.uploads.sources.replace')
            : $t('admin.problems.uploads.sources.upload')
        "
        :accept="acceptOfExtensions(SOURCE_EXTENSIONS[uploadKind])"
        :is-pending="upload.isPending.value"
        :max-bytes="SOURCE_MAX_BYTES"
        @picked="upload.run({ kind: uploadKind, file: $event })"
      />
      <button
        v-if="storedName"
        type="button"
        :class="[iconButtonClass('ghost'), 'text-destructive']"
        :aria-label="$t('admin.problems.uploads.sources.remove', { name: storedName })"
        :title="$t('admin.problems.uploads.sources.remove', { name: storedName })"
        @click="isConfirmShown = true"
      >
        <Trash2 aria-hidden="true" class="size-4" :stroke-width="1.75" />
      </button>
    </div>
    <AdminStatus
      v-if="upload.failure.value"
      kind="refused"
      :text="failureReasonOf(upload.failure.value)"
    />
    <ConfirmDialog
      v-model:visible="isConfirmShown"
      :title="$t('admin.problems.uploads.sources.removeTitle', { name: storedName ?? '' })"
      :body="$t('admin.problems.uploads.sources.removeBody')"
      tone="danger"
      :busy="remove.isPending.value"
      @confirm="remove.run(kind)"
    >
      <template #error>
        <AdminStatus
          v-if="remove.failure.value"
          kind="refused"
          :text="failureReasonOf(remove.failure.value)"
        />
      </template>
    </ConfirmDialog>
  </li>
</template>
