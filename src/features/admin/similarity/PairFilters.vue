<script setup lang="ts">
import AppButton from '@/components/ui/AppButton.vue';
import FormField from '@/components/ui/FormField.vue';
import SelectField from '@/components/ui/SelectField.vue';
import TextInput from '@/components/ui/TextInput.vue';
import type { PairFilter, ProblemOption } from './similarity-pairs';

/**
 * The pair list's filter row, right under the header: problem, language family and the lowest similarity, with "Đặt lại".
 * The list has no text to search, so this is a plain row of fields (`FilterBar` is built around its search box).
 */
const props = defineProps<{
  filter: PairFilter;
  problems: ProblemOption[];
  languages: string[];
  /** The run's threshold in percent: no pair sits below it. */
  runMinPercent: number;
}>();
const emit = defineEmits<{ change: [filter: PairFilter]; reset: [] }>();

/** Every change restarts the list at its first page. */
const changeTo = (patch: Partial<PairFilter>) =>
  emit('change', { ...props.filter, ...patch, page: 1 });
const onMinPercentChange = (event: Event) => {
  const value = (event.target as HTMLInputElement).value;
  changeTo({ minPercent: value === '' ? null : Number(value) });
};
</script>

<template>
  <form class="flex flex-col gap-2" @submit.prevent>
    <div class="grid items-start gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto]">
      <FormField :label="$t('admin.similarity.pairs.filters.problem')">
        <SelectField
          :model-value="filter.problemId"
          @update:model-value="changeTo({ problemId: String($event ?? '') })"
        >
          <option value="">
            {{ $t('admin.similarity.pairs.filters.allProblems', { count: problems.length }) }}
          </option>
          <option v-for="problem in problems" :key="problem.id" :value="problem.id">
            {{ problem.code }}
          </option>
        </SelectField>
      </FormField>
      <FormField :label="$t('admin.similarity.pairs.filters.language')">
        <SelectField
          :model-value="filter.language"
          @update:model-value="changeTo({ language: String($event ?? '') })"
        >
          <option value="">{{ $t('admin.similarity.pairs.filters.allLanguages') }}</option>
          <option v-for="language in languages" :key="language" :value="language">
            {{ language }}
          </option>
        </SelectField>
      </FormField>
      <FormField
        :label="$t('admin.similarity.pairs.filters.minPercent')"
        :hint="
          $t('admin.similarity.pairs.filters.minPercentHint', {
            fraction: filter.minPercent === null ? '' : filter.minPercent / 100,
            minPercent: runMinPercent,
          })
        "
      >
        <TextInput
          :model-value="filter.minPercent ?? ''"
          type="number"
          min="0"
          max="100"
          step="1"
          inputmode="numeric"
          @change="onMinPercentChange"
        />
      </FormField>
      <div class="flex items-end sm:col-span-2 lg:col-span-1 lg:pt-6">
        <AppButton tone="ghost" @click="emit('reset')">
          {{ $t('admin.similarity.pairs.filters.reset') }}
        </AppButton>
      </div>
    </div>
    <p class="m-0 text-meta text-muted-foreground">
      {{ $t('admin.similarity.pairs.filters.hiddenNote') }}
    </p>
  </form>
</template>
