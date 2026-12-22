<script setup lang="ts">
import { computed, ref } from 'vue';
import type { LanguageAdmin } from '@/api/types/languages-admin';
import AppButton from '@/components/ui/AppButton.vue';
import Card from '@/components/ui/Card.vue';
import Disclosure from '@/components/ui/Disclosure.vue';
import Notice from '@/components/ui/Notice.vue';
import { failureTextOf } from '../ui/admin-errors';
import AdminLeaveGuard from '../ui/form/AdminLeaveGuard.vue';
import AdminSaveBar from '../ui/form/AdminSaveBar.vue';
import LanguageContentSection from './LanguageContentSection.vue';
import LanguageEditorSection from './LanguageEditorSection.vue';
import LanguageIdentitySection from './LanguageIdentitySection.vue';
import { useLanguageForm } from './use-language-form';

const props = defineProps<{ language: LanguageAdmin | null }>();
const { form, mode, errors, changeCount, savedAt, isPending, failure, submit, discard } =
  useLanguageForm(props.language);
/** A refusal that no box can show (a field error is already under its box) goes on the page line. */
const pageFailure = computed(() =>
  failure.value && Object.keys(errors.value).length === 0 ? failureTextOf(failure.value) : null,
);
/**
 * The optional text sits behind a disclosure; it opens by itself for a language that has some, or
 * when a refusal names it.
 */
const isContentOpen = ref(
  Boolean(props.language?.template || props.language?.info || props.language?.description),
);
const hasContentError = computed(() =>
  Boolean(errors.value.template || errors.value.info || errors.value.description),
);
</script>

<template>
  <form class="flex max-w-(--qa-form) flex-col gap-6" @submit.prevent="submit">
    <fieldset :disabled="isPending" class="m-0 flex min-w-0 flex-col gap-6 border-0 p-0">
      <LanguageIdentitySection v-model:form="form" :mode="mode" :errors="errors" />
      <LanguageEditorSection v-model:form="form" :errors="errors" />
      <Card padding="md">
        <Disclosure
          :open="isContentOpen || hasContentError"
          :label="$t('admin.languages.form.groups.content')"
          @update:open="isContentOpen = $event"
        >
          <LanguageContentSection v-model:form="form" :errors="errors" />
        </Disclosure>
      </Card>
    </fieldset>
    <Notice v-if="pageFailure" tone="danger" compact>{{ pageFailure }}</Notice>
    <AdminSaveBar
      data-testid="language-save-bar"
      :dirty-count="changeCount"
      :pending="isPending"
      :saved-at="savedAt"
      :allow-clean="mode === 'create'"
      :save-label="mode === 'create' ? $t('admin.languages.form.create') : $t('common.save')"
      @discard="discard"
    >
      <template v-if="mode === 'create'" #status>
        <span class="text-muted-foreground">{{ $t('admin.languages.form.required') }}</span>
      </template>
      <template v-if="mode === 'create'" #actions>
        <AppButton tone="ghost" :to="{ name: 'admin-languages' }">{{
          $t('common.cancel')
        }}</AppButton>
      </template>
    </AdminSaveBar>
    <AdminLeaveGuard v-if="mode === 'edit'" :dirty-count="changeCount" />
  </form>
</template>
