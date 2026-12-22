<script setup lang="ts">
import type { Component } from 'vue';
import Chip from '@/components/ui/Chip.vue';
import type { ChipTone as UiChipTone } from '@/components/ui/Chip.vue';

/**
 * `positive`, `caution` and `negative` mean the same as `success`, `warning` and `danger`, the
 * names `Chip` uses.
 */
export type ChipTone =
  | 'neutral'
  | 'accent'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'
  | 'positive'
  | 'caution'
  | 'negative';

/** Deprecated: new code uses `Chip` directly, with the tones mapped as below. */
withDefaults(defineProps<{ tone?: ChipTone; icon?: Component }>(), {
  tone: 'neutral',
  icon: undefined,
});

const TONES: Record<ChipTone, UiChipTone> = {
  neutral: 'neutral',
  accent: 'accent',
  success: 'success',
  warning: 'warning',
  danger: 'danger',
  info: 'info',
  positive: 'success',
  caution: 'warning',
  negative: 'danger',
};
</script>

<template>
  <Chip :tone="TONES[tone]" :icon="icon" size="sm">
    <slot />
  </Chip>
</template>
