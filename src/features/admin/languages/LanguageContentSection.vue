<script setup lang="ts">
import { computed } from 'vue';
import FormField from '@/components/ui/FormField.vue';
import TextArea from '@/components/ui/TextArea.vue';
import { formatNumber } from '@/lib/format';
import { useLocaleStore } from '@/stores/locale.store';
import type { FieldErrors } from '../ui/admin-errors';
import { LANGUAGE_LIMITS, codePointsOf } from './language-form';
import type { LanguageForm } from './language-form';

/**
 * The optional display text (template, info, description): the fields only; `LanguageForm` puts
 * them in a `Disclosure`.
 */
defineProps<{ errors: FieldErrors }>();
const form = defineModel<LanguageForm>('form', { required: true });
const locale = useLocaleStore();
const textLimitText = computed(() => formatNumber(LANGUAGE_LIMITS.text, locale.locale));
const countOf = (text: string) => formatNumber(codePointsOf(text), locale.locale);
</script>

<template>
  <div class="flex flex-col gap-5">
    <FormField
      :label="$t('admin.languages.form.labels.template')"
      input-id="language-template"
      :hint="$t('admin.languages.form.hints.template')"
      :error="errors.template"
    >
      <TextArea v-model="form.template" :rows="5" class="font-mono" />
      <template #after>
        <span class="text-caption text-muted-foreground">
          {{ countOf(form.template) }} / {{ textLimitText }}
        </span>
      </template>
    </FormField>
    <FormField
      :label="$t('admin.languages.form.labels.info')"
      input-id="language-info"
      :error="errors.info"
    >
      <TextArea v-model="form.info" :rows="3" />
      <template #after>
        <span class="text-caption text-muted-foreground">
          {{ countOf(form.info) }} / {{ textLimitText }}
        </span>
      </template>
    </FormField>
    <FormField
      :label="$t('admin.languages.form.labels.description')"
      input-id="language-description"
      :error="errors.description"
    >
      <TextArea v-model="form.description" :rows="3" />
      <template #after>
        <span class="text-caption text-muted-foreground">
          {{ countOf(form.description) }} / {{ textLimitText }}
        </span>
      </template>
    </FormField>
  </div>
</template>
