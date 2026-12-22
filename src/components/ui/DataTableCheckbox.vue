<script setup lang="ts">
import { Minus } from '@lucide/vue';
import { Checkbox } from '@/components/shadcn/checkbox';
import CheckDraw from './CheckDraw.vue';

/** The label is the larger touch target, and its negative margin keeps the row from growing. */
defineProps<{ checked: boolean; indeterminate?: boolean; label: string }>();
defineEmits<{ change: [checked: boolean] }>();
</script>

<template>
  <label
    class="inline-flex size-4 items-center justify-center align-middle touch:-m-3.5 touch:size-11"
  >
    <Checkbox
      v-slot="{ modelValue }"
      class="t-check"
      :model-value="indeterminate ? 'indeterminate' : checked"
      :aria-label="label"
      @update:model-value="$emit('change', $event === true)"
    >
      <Minus v-if="modelValue === 'indeterminate'" aria-hidden="true" />
      <CheckDraw v-else />
    </Checkbox>
  </label>
</template>
