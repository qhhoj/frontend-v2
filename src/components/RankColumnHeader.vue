<script setup lang="ts">
/**
 * Shows "#" to sighted readers and `label` to screen readers, so the rank column of a table stays
 * narrow.
 */
defineProps<{ label: string }>();
</script>

<template>
  <span
    ><span aria-hidden="true">#</span><span class="sr-only">{{ label }}</span></span
  >
</template>
