<script setup lang="ts">
import { Lock } from 'lucide-vue-next';
import Card from '@/components/ui/Card.vue';
import Chip from '@/components/ui/Chip.vue';
import FormField from '@/components/ui/FormField.vue';
import TextInput from '@/components/ui/TextInput.vue';
import type { FieldErrors } from '../ui/admin-errors';
import type { LanguageForm } from './language-form';

defineProps<{ mode: 'create' | 'edit'; errors: FieldErrors }>();
const form = defineModel<LanguageForm>('form', { required: true });
</script>

<template>
  <Card
    padding="md"
    :title="$t('admin.languages.form.groups.identity')"
    class="flex flex-col gap-4"
  >
    <div class="grid gap-5 md:grid-cols-2">
      <FormField
        v-if="mode === 'create'"
        :label="$t('admin.languages.form.labels.key')"
        required
        input-id="language-key"
        :hint="$t('admin.languages.form.hints.key')"
        :error="errors.key"
      >
        <TextInput v-model="form.key" type="text" autocomplete="off" class="font-mono" />
      </FormField>
      <div v-else data-testid="language-key-sealed" class="flex flex-col gap-1.5">
        <span class="text-sm font-medium">{{ $t('admin.languages.form.labels.key') }}</span>
        <div class="flex min-h-(--qh-control) flex-wrap items-center gap-2">
          <Lock aria-hidden="true" class="size-4 text-muted-foreground" />
          <span class="font-mono">{{ form.key }}</span>
          <Chip size="sm">{{ $t('admin.languages.form.sealed') }}</Chip>
        </div>
        <p class="text-meta text-muted-foreground">
          {{ $t('admin.languages.form.hints.sealed') }}
        </p>
      </div>
      <FormField
        :label="$t('admin.languages.form.labels.name')"
        required
        input-id="language-name"
        :hint="$t('admin.languages.form.hints.name')"
        :error="errors.name"
      >
        <TextInput v-model="form.name" type="text" />
      </FormField>
      <FormField
        :label="$t('admin.languages.form.labels.shortName')"
        input-id="language-shortName"
        :hint="
          mode === 'create'
            ? $t('admin.languages.form.hints.shortName')
            : $t('admin.languages.form.hints.shortNameEdit')
        "
        :error="errors.shortName"
      >
        <TextInput v-model="form.shortName" type="text" />
      </FormField>
      <FormField
        :label="$t('admin.languages.form.labels.commonName')"
        required
        input-id="language-commonName"
        :error="errors.commonName"
      >
        <TextInput v-model="form.commonName" type="text" />
      </FormField>
    </div>
  </Card>
</template>
