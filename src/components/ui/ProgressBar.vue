<script setup lang="ts">
import { computed } from 'vue';
import { Progress } from '@/components/shadcn/progress';

/** `positive` and `negative` mean the same as `success` and `danger`. */
export type ProgressTone = 'accent' | 'success' | 'warning' | 'danger' | 'positive' | 'negative';

const props = withDefaults(
  defineProps<{
    value: number;
    max?: number;
    tone?: ProgressTone;
    /** What is measured; read out by screen readers. */
    label: string;
  }>(),
  { max: 100, tone: 'accent' },
);

/**
 * shadcn's indicator is `bg-primary`; a tone recolours it through its `data-slot` (a deeper
 * selector than the utility).
 */
const FILLS: Record<ProgressTone, string> = {
  accent: '',
  success: '[&>[data-slot=progress-indicator]]:bg-positive',
  warning: '[&>[data-slot=progress-indicator]]:bg-warning',
  danger: '[&>[data-slot=progress-indicator]]:bg-destructive',
  positive: '[&>[data-slot=progress-indicator]]:bg-positive',
  negative: '[&>[data-slot=progress-indicator]]:bg-destructive',
};

/**
 * Progress reads its value as a percentage, so the fill is passed as one; the readout keeps the
 * caller's own value and max.
 */
const clampedValue = computed(() => Math.min(Math.max(props.value, 0), Math.max(props.max, 0)));
const fillPercent = computed(() => (props.max > 0 ? (clampedValue.value / props.max) * 100 : 0));
</script>

<template>
  <Progress
    :model-value="fillPercent"
    :max="100"
    :aria-valuenow="clampedValue"
    :aria-valuemax="max"
    :aria-label="label"
    class="h-2"
    :class="FILLS[tone]"
  />
</template>
