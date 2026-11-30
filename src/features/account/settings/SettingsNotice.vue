<script setup lang="ts">
import Notice from '@/components/ui/Notice.vue';
import type { BitKind } from '@/mascot/bit-frames';
import type { BitMood } from '@/mascot/bit-moods';

type SettingsTone = 'success' | 'error' | 'warning' | 'info';
const TONES = { success: 'success', error: 'danger', warning: 'warning', info: 'info' } as const;
/**
 * A thin wrapper kept for old call sites (use `Notice` in new code; `error` is its `danger`). It draws no Bit: a view
 * shows one Bit (in `#start`, an empty state or a state card), never one per notice. `bit` is still accepted so old call
 * sites compile, and ignored.
 */
defineProps<{ tone: SettingsTone; bit?: BitMood | BitKind }>();
</script>

<template>
  <Notice :tone="TONES[tone]">
    <slot />
    <template #action><slot name="action" /></template>
  </Notice>
</template>
