<script setup lang="ts">
import { ChevronDown } from '@lucide/vue';
import { computed, useSlots } from 'vue';
import { toolbarControlClass } from './toolbar-classes';

/**
 * A native select that looks like a toolbar button. The invisible select covers the whole control,
 * so a tap anywhere opens it.
 * The width fits the longest option.
 */
const props = defineProps<{
  label: string;
  modelValue: string;
  options: { value: string; label: string }[];
  active: boolean;
}>();
const emit = defineEmits<{ 'update:modelValue': [value: string] }>();
const hasIcon = Boolean(useSlots()['chosen-icon']);
const chosen = computed(
  () => props.options.find((option) => option.value === props.modelValue)?.label ?? '',
);
</script>

<template>
  <label class="relative" :class="toolbarControlClass(active)">
    <span class="text-muted-foreground">{{ label }}:</span>
    <span aria-hidden="true" class="grid max-w-44 pr-5 text-left">
      <span
        v-for="option in options"
        :key="option.value"
        class="invisible col-start-1 row-start-1 truncate"
        :class="{ 'pl-5.5': hasIcon }"
        >{{ option.label }}</span
      >
      <span class="col-start-1 row-start-1 flex min-w-0 items-center gap-1.5">
        <slot name="chosen-icon" />
        <span class="truncate">{{ chosen }}</span>
      </span>
    </span>
    <select
      :value="modelValue"
      class="absolute -inset-px size-[calc(100%+2px)] cursor-pointer appearance-none text-base opacity-0"
      @change="emit('update:modelValue', ($event.target as HTMLSelectElement).value)"
    >
      <option v-for="option in options" :key="option.value" :value="option.value">
        {{ option.label }}
      </option>
    </select>
    <ChevronDown class="pointer-events-none absolute right-3 size-4" aria-hidden="true" />
  </label>
</template>
