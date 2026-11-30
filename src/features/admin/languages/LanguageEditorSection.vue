<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import Card from '@/components/ui/Card.vue';
import Checkbox from '@/components/ui/Checkbox.vue';
import FormField from '@/components/ui/FormField.vue';
import TextInput from '@/components/ui/TextInput.vue';
import { formatNumber } from '@/lib/format';
import { useLocaleStore } from '@/stores/locale.store';
import type { FieldErrors } from '../ui/admin-errors';
import { megabytesOf } from './language-form';
import type { LanguageForm } from './language-form';

defineProps<{ errors: FieldErrors }>();
const form = defineModel<LanguageForm>('form', { required: true });
const { t } = useI18n();
const locale = useLocaleStore();
const megabytes = computed(() => megabytesOf(form.value.fileSizeLimit));
/** The byte range always; the megabytes only while the typed number is valid. */
const fileSizeHint = computed(() => {
  const range = t('admin.languages.form.hints.fileSize');
  if (megabytes.value === null) return range;
  const shown = t('admin.languages.form.hints.fileSizeMb', {
    megabytes: formatNumber(megabytes.value, locale.locale),
  });
  return `${range} · ${shown}`;
});
</script>

<template>
  <Card padding="md" :title="$t('admin.languages.form.groups.editor')" class="flex flex-col gap-4">
    <div class="grid gap-5 md:grid-cols-2">
      <FormField
        :label="$t('admin.languages.form.labels.ace')"
        required
        input-id="language-ace"
        :hint="$t('admin.languages.form.hints.editor')"
        :error="errors.ace"
      >
        <TextInput v-model="form.ace" type="text" class="font-mono" />
      </FormField>
      <FormField
        :label="$t('admin.languages.form.labels.pygments')"
        required
        input-id="language-pygments"
        :hint="$t('admin.languages.form.hints.editor')"
        :error="errors.pygments"
      >
        <TextInput v-model="form.pygments" type="text" class="font-mono" />
      </FormField>
      <FormField
        :label="$t('admin.languages.form.labels.extension')"
        required
        input-id="language-extension"
        :hint="$t('admin.languages.form.hints.extension')"
        :error="errors.extension"
      >
        <TextInput v-model="form.extension" type="text" class="font-mono" />
      </FormField>
      <FormField
        :label="$t('admin.languages.form.labels.fileSize')"
        input-id="language-fileSizeLimit"
        :hint="fileSizeHint"
        :error="errors.fileSizeLimit"
      >
        <TextInput v-model="form.fileSizeLimit" type="text" inputmode="numeric" />
      </FormField>
      <div class="flex flex-col gap-1 md:col-span-2">
        <Checkbox
          v-model="form.fileOnly"
          input-id="language-fileOnly"
          :label="$t('admin.languages.form.labels.fileOnly')"
        />
        <Checkbox
          v-model="form.includeInProblem"
          input-id="language-includeInProblem"
          :label="$t('admin.languages.form.labels.includeInProblem')"
        />
      </div>
    </div>
  </Card>
</template>
