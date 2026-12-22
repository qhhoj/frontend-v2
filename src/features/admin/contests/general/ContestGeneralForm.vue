<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import Chip from '@/components/ui/Chip.vue';
import Disclosure from '@/components/ui/Disclosure.vue';
import StatusMark from '@/components/ui/StatusMark.vue';
import type { CreationOwner } from '../../creation/creation-owners';
import Card from '@/components/ui/Card.vue';
import type { FieldErrors } from '../../ui/admin-errors';
import type { EditorView } from '../../ui/form/editor-view';
import type { ContestForm } from '../contest-form';
import ContestAccessSection from './ContestAccessSection.vue';
import ContestBasicForm from './ContestBasicForm.vue';
import ContestFormatSection from './ContestFormatSection.vue';
import ContestInfoSection from './ContestInfoSection.vue';
import ContestOperationsSection from './ContestOperationsSection.vue';
import ContestPeopleSection from './ContestPeopleSection.vue';
import ContestRatingSection from './ContestRatingSection.vue';
import ContestTimeSection from './ContestTimeSection.vue';
import { contestAdvancedCount } from './contest-views';
import SectionJumpSelect from './SectionJumpSelect.vue';

/**
 * The general form: the basics in one card, and the rest ("Nâng cao") in a disclosure under it, closed by default and bound
 * to `?view=advanced` by the parent (`view`, `show-view`). Open, "Đi tới mục" sits above the sections, except from 1280 px
 * when `hasRail` (the tab's side rail lists the sections instead).
 */
const form = defineModel<ContestForm>({ required: true });
const props = defineProps<{
  errors: FieldErrors;
  isCreate: boolean;
  hasCodes: { access: boolean; ranking: boolean };
  view: EditorView;
  errorViews: readonly EditorView[];
  /** The last saved form (the empty form on create): the Advanced badge counts what differs from it. */
  saved: ContestForm;
  hasRail?: boolean;
  /** The organization a new contest is created in; it fixes the organization access fields. */
  owner?: CreationOwner | null;
}>();
const emit = defineEmits<{ showView: [view: EditorView] }>();
const { t } = useI18n();
const advancedCount = computed(() => contestAdvancedCount(form.value, props.saved));
const isAdvanced = computed({
  get: () => props.view === 'advanced',
  set: (open: boolean) => emit('showView', open ? 'advanced' : 'basic'),
});
</script>

<template>
  <div class="flex min-w-0 flex-col gap-2">
    <Card as="div" variant="flat" class="flex min-w-0 flex-col">
      <ContestBasicForm v-model="form" :errors="errors" :is-create="false" :saved="saved" />
    </Card>
    <Disclosure
      v-model:open="isAdvanced"
      :label="t('admin.form.view.advanced')"
      data-testid="editor-view-advanced"
    >
      <template #summary>
        <Chip
          v-if="advancedCount > 0"
          size="sm"
          class="font-mono tabular-nums"
          data-testid="editor-view-advanced-count"
          :aria-label="t('admin.form.view.changedCount', { count: advancedCount }, advancedCount)"
        >
          {{ advancedCount }}
        </Chip>
        <StatusMark
          v-if="errorViews.includes('advanced')"
          tone="danger"
          :label="t('admin.form.view.hasErrors')"
        />
      </template>
      <div class="flex min-w-0 flex-col gap-3">
        <SectionJumpSelect :class="hasRail && 'xl:hidden'" />
        <Card as="div" variant="flat" class="flex min-w-0 flex-col">
          <ContestInfoSection v-model="form" :errors="errors" />
          <ContestPeopleSection v-model="form" />
          <ContestTimeSection v-model="form" :errors="errors" />
          <ContestFormatSection v-model="form" :errors="errors" :saved="saved" />
          <ContestAccessSection
            v-model="form"
            :errors="errors"
            :has-codes="hasCodes"
            :owner="owner"
          />
          <ContestRatingSection v-model="form" :errors="errors" />
          <ContestOperationsSection v-model="form" :errors="errors" />
        </Card>
      </div>
    </Disclosure>
  </div>
</template>
