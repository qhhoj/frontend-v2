<script setup lang="ts" generic="T extends string">
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
  FieldLegend,
  FieldSet,
  FieldTitle,
} from '@/components/shadcn/field';
import { RadioGroup, RadioGroupItem } from '@/components/shadcn/radio-group';

/**
 * One choice among a few, each with a one-line explanation: a fieldset of shadcn radio cards (`FieldLabel` around a `Field`: the whole
 * card clickable, 44 px or taller, the checked card framed in the accent). For short labels use `RadioGroup`; for long lists a select.
 * The optional `extra` slot (gets the `option`) adds a line under the description, such as a small preview; `legendHidden` hides
 * the legend visually when a heading above already names the group.
 */
const model = defineModel<T>({ required: true });
defineProps<{
  legend: string;
  name: string;
  options: { value: T; label: string; description: string }[];
  legendHidden?: boolean;
  /** Columns from `md` up (two by default; from `sm` always two). */
  cols?: 2 | 3;
}>();
</script>

<template>
  <FieldSet class="m-0 min-w-0 gap-1.5 border-0 p-0">
    <FieldLegend variant="label" class="mb-0 font-semibold" :class="{ 'sr-only': legendHidden }">
      {{ legend }}
    </FieldLegend>
    <RadioGroup
      :model-value="model"
      :name="name"
      :aria-label="legend"
      class="gap-2 sm:grid-cols-2"
      :class="{ 'md:grid-cols-3': cols === 3 }"
      @update:model-value="model = $event as T"
    >
      <FieldLabel
        v-for="option in options"
        :key="option.value"
        :data-testid="`${name}-${option.value}`"
        class="min-h-11 cursor-pointer"
      >
        <Field orientation="horizontal" class="items-start gap-3">
          <RadioGroupItem :value="option.value" class="mt-0.5" />
          <FieldContent class="min-w-0">
            <FieldTitle class="font-semibold">{{ option.label }}</FieldTitle>
            <FieldDescription>{{ option.description }}</FieldDescription>
            <slot name="extra" :option="option" />
          </FieldContent>
        </Field>
      </FieldLabel>
    </RadioGroup>
  </FieldSet>
</template>
