<script setup lang="ts">
import { CircleAlert } from '@lucide/vue';

/** The mark after a tab or segment label. The shape, not only the colour, tells the tones apart. */
defineProps<{
  /** `accent` is unsaved edits, `danger` is something to fix. */
  tone: 'accent' | 'danger';
  /** Read by assistive tech and shown on hover. */
  label: string;
}>();
</script>

<template>
  <span :title="label" class="inline-flex shrink-0 items-center align-middle">
    <CircleAlert v-if="tone === 'danger'" aria-hidden="true" class="size-3.5 text-destructive" />
    <span v-else aria-hidden="true" class="size-2 rounded-full bg-primary" />
    <span class="sr-only">{{ label }}</span>
  </span>
</template>
