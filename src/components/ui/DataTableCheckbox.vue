<script setup lang="ts">
import { Minus } from 'lucide-vue-next';
import { Checkbox } from '@/components/shadcn/checkbox';
import CheckDraw from './CheckDraw.vue';

/**
 * The selection box of a DataTable row or header (shadcn `Checkbox`; `indeterminate` shows a dash): 16 px to the eye, 44 px to a
 * finger on a coarse pointer. The label around it is the hit area, and its negative margin hands the extra size back: a row never grows.
 */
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
