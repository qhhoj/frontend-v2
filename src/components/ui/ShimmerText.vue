<script setup lang="ts">
/**
 * An in-progress label that shimmers ("Đang chấm…", transitions.dev 15): the text is muted and a highlight band sweeps across it on a
 * loop. Pure CSS (`t-shimmer`, theme/transitions/shimmer-text.css): the same words are copied into `data-text`, so `text` is a prop,
 * not a slot. Reduced motion stops the sweep; low-power mode paints the plain muted label. Without this part the same look is
 * `<span class="t-shimmer" data-text="Đang chấm…">Đang chấm…</span>`.
 */
defineProps<{ text: string }>();
</script>

<template>
  <span class="t-shimmer" :data-text="text">{{ text }}</span>
</template>
