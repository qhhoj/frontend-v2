<script setup lang="ts">
import { NativeSelect, NativeSelectOption } from '@/components/shadcn/native-select';
import { useControlWiring } from './FormField.control';

/**
 * A native select (shadcn `NativeSelect`: it stays the browser's own picker, which phones need) with a chevron. `placeholder` is
 * the empty option; leave it out when the field always has a value. Options go in the default slot; extra attributes go to the
 * select, `class` to the frame around it. Inside a `FormField` it takes the field's id and description.
 */
defineOptions({ inheritAttrs: false });
defineProps<{ placeholder?: string }>();
const model = defineModel<string | number>();
const wiring = useControlWiring();
/** The frame is as wide as its container (a `class` can narrow it); the select inside is a control tall and shows the disabled pair. */
const FRAME =
  'w-full has-[select:disabled]:[opacity:1]! [&_select]:h-auto [&_select]:min-h-(--qh-control) [&_select:disabled]:pointer-events-auto [&_select:disabled]:border-border [&_select:disabled]:bg-muted [&_select:disabled]:text-muted-foreground';
</script>

<template>
  <NativeSelect v-bind="{ ...$attrs, ...wiring }" v-model="model" :class="[FRAME, $attrs.class]">
    <NativeSelectOption v-if="placeholder !== undefined" value="">{{
      placeholder
    }}</NativeSelectOption>
    <slot />
  </NativeSelect>
</template>
