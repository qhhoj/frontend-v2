<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { createJudge } from '@/api/judges-admin.api';
import type { Judge } from '@/api/types/judges-admin';
import Drawer from '@/components/ui/Drawer.vue';
import FormField from '@/components/ui/FormField.vue';
import Notice from '@/components/ui/Notice.vue';
import SaveBar from '@/components/ui/SaveBar.vue';
import TextArea from '@/components/ui/TextArea.vue';
import TextInput from '@/components/ui/TextInput.vue';
import { failureTextOf, hasIssueCode } from '../ui/admin-errors';
import { useAdminMutation } from '../ui/use-admin-mutation';
import { JUDGE_DESCRIPTION_MAX, JUDGE_NAME_PATTERN, trimmedDescription } from './judge-stats';
import { useJudgesCache } from './judges.queries';

/**
 * Create a judge from the list: a name and a description in a drawer. The auth key comes back once; `created` hands it to the
 * page, which shows it after this drawer has closed.
 */
const visible = defineModel<boolean>('visible', { required: true });
const emit = defineEmits<{ created: [judge: Judge, authKey: string] }>();
const { t } = useI18n();
const cache = useJudgesCache();
const name = ref('');
const description = ref('');
const clientNameError = ref<string | null>(null);
const clientDescriptionError = ref<string | null>(null);
const FORM_ID = 'judge-add-form';

const create = useAdminMutation<
  { name: string; description?: string },
  { judge: Judge; authKey: string }
>({
  mutate: (body) => createJudge(body),
  onDone: ({ judge }) => cache.add(judge),
});

/** The backend answers a taken name with 409 and issue code `name_taken`; the form names it in the SPA's words. */
const isNameTaken = computed(() => hasIssueCode(create.failure.value, 'name_taken'));
const nameError = computed(() => {
  if (clientNameError.value) return clientNameError.value;
  return isNameTaken.value ? t('admin.judges.add.nameTaken') : null;
});
const pageFailure = computed(() =>
  create.failure.value && !isNameTaken.value ? failureTextOf(create.failure.value) : null,
);

/** A fresh form each time the drawer opens. */
watch(visible, (isOpen) => {
  if (!isOpen) return;
  name.value = '';
  description.value = '';
  clientNameError.value = null;
  clientDescriptionError.value = null;
  create.reset();
});

async function submit() {
  clientNameError.value = JUDGE_NAME_PATTERN.test(name.value)
    ? null
    : t('admin.judges.add.nameInvalid');
  clientDescriptionError.value =
    description.value.length > JUDGE_DESCRIPTION_MAX
      ? t('admin.judges.add.descriptionTooLong')
      : null;
  if (clientNameError.value || clientDescriptionError.value) return;
  const result = await create.run({
    name: name.value,
    description: trimmedDescription(description.value) || undefined,
  });
  if (!result) return;
  visible.value = false;
  emit('created', result.judge, result.authKey);
}
</script>

<template>
  <Drawer v-model:visible="visible" size="sm" :title="$t('admin.judges.add.title')">
    <form :id="FORM_ID" class="flex flex-col gap-5" novalidate @submit.prevent="submit">
      <FormField
        :label="$t('admin.judges.add.nameLabel')"
        input-id="judge-name"
        required
        :hint="$t('admin.judges.add.nameHint')"
        :error="nameError ?? undefined"
      >
        <TextInput v-model="name" type="text" autocomplete="off" autofocus />
      </FormField>
      <FormField
        :label="$t('admin.judges.add.descriptionLabel')"
        input-id="judge-description"
        optional
        :hint="$t('admin.judges.add.descriptionHint')"
        :error="clientDescriptionError ?? undefined"
      >
        <TextArea v-model="description" :rows="3" />
      </FormField>
      <Notice v-if="pageFailure" tone="danger" inline>{{ pageFailure }}</Notice>
    </form>
    <template #footer>
      <SaveBar
        variant="footer"
        allow-clean
        :form="FORM_ID"
        :dirty-count="0"
        :pending="create.isPending.value"
        :save-label="$t('admin.judges.add.submit')"
      />
    </template>
  </Drawer>
</template>
