<script setup lang="ts">
import Notice from '@/components/ui/Notice.vue';

type SettingsTone = 'success' | 'error' | 'warning' | 'info';
const TONES = { success: 'success', error: 'danger', warning: 'warning', info: 'info' } as const;
/**
 * A thin wrapper kept for old call sites (use `Notice` in new code; `error` is its `danger`). It draws no Bit: a view
 * shows one Bit (in `#start`, an empty state or a state card), never one per notice.
 */
defineProps<{ tone: SettingsTone }>();
</script>

<template>
  <Notice :tone="TONES[tone]">
    <slot />
    <template #action><slot name="action" /></template>
  </Notice>
</template>
