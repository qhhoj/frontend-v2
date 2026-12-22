<script setup lang="ts">
/**
 * A tick box for one row or the whole page. Text in the default slot is inside the label, so a tap
 * on it ticks the box.
 */
defineProps<{ checked: boolean; label: string }>();
defineEmits<{ change: [] }>();
</script>

<template>
  <label class="inline-flex min-h-10 touch:min-h-11 shrink-0 items-center gap-1">
    <span class="inline-flex size-10 touch:size-11 items-center justify-center">
      <input
        type="checkbox"
        class="size-5"
        :checked="checked"
        :aria-label="label"
        @change="$emit('change')"
      />
    </span>
    <slot />
  </label>
</template>
