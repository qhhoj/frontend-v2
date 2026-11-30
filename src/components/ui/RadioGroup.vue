<script setup lang="ts" generic="T extends string | number">
import { FieldLegend, FieldSet } from '@/components/shadcn/field';
import { Label } from '@/components/shadcn/label';
import { RadioGroup as ShadcnRadioGroup, RadioGroupItem } from '@/components/shadcn/radio-group';
import { CHOICE_ROW, RADIO_DISABLED } from './choice-classes';

/**
 * One choice among a few short options: a fieldset around shadcn's `RadioGroup`, each option in a 44 px row on touch. Options carry
 * an optional one-line `description`; `inline` lays them side by side. For options that need a sentence each, use `ChoiceCards`.
 * `legend` names the group (visually hidden with `legendHidden`). `name` posts the chosen value with a form.
 */
/** Null while nothing is chosen. */
const model = defineModel<T | null>({ required: true });
defineProps<{
  legend: string;
  name: string;
  options: { value: T; label: string; description?: string; disabled?: boolean }[];
  inline?: boolean;
  legendHidden?: boolean;
}>();
</script>

<template>
  <FieldSet class="m-0 min-w-0 gap-1.5 border-0 p-0">
    <FieldLegend variant="label" class="mb-0 font-semibold" :class="{ 'sr-only': legendHidden }">
      {{ legend }}
    </FieldLegend>
    <ShadcnRadioGroup
      :model-value="model ?? undefined"
      :name="name"
      :aria-label="legend"
      class="gap-1"
      :class="inline && 'flex flex-row flex-wrap gap-x-6'"
      @update:model-value="model = $event as T"
    >
      <Label
        v-for="option in options"
        :key="option.value"
        :data-testid="`${name}-${option.value}`"
        :class="[CHOICE_ROW, option.disabled ? 'cursor-not-allowed' : 'cursor-pointer']"
      >
        <RadioGroupItem
          :value="option.value"
          :disabled="option.disabled"
          :class="['mt-0.5 touch:mt-0', RADIO_DISABLED]"
        />
        <span class="flex min-w-0 flex-col">
          <span
            class="text-sm font-semibold"
            :class="{ 'text-muted-foreground': option.disabled }"
            >{{ option.label }}</span
          >
          <span v-if="option.description" class="text-meta text-muted-foreground">{{
            option.description
          }}</span>
        </span>
      </Label>
    </ShadcnRadioGroup>
  </FieldSet>
</template>
