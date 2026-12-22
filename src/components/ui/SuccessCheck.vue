<script setup lang="ts">
import { Check } from '@lucide/vue';

/** An animated tick that plays once on mount; change its `key` to play it again. */
const props = withDefaults(
  defineProps<{
    size?: 'sm' | 'md' | 'lg';
    /** Only when no text beside the tick says it; without it the tick is decorative. */
    label?: string;
  }>(),
  {
    size: 'md',
    label: undefined,
  },
);
const SIZES = { sm: 'size-4', md: 'size-6', lg: 'size-10' } as const;
</script>

<template>
  <span
    class="t-success-check inline-flex text-positive"
    :role="props.label ? 'img' : undefined"
    :aria-label="props.label"
    :aria-hidden="props.label ? undefined : 'true'"
    data-testid="success-check"
  >
    <Check aria-hidden="true" :class="SIZES[size]" :stroke-width="2.5" />
  </span>
</template>
