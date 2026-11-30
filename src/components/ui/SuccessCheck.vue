<script setup lang="ts">
import { Check } from 'lucide-vue-next';

/**
 * An animated tick for a moment that went well: "accepted", "saved", "sent" (transitions.dev 10, success check). It fades in,
 * rotates upright, settles with a bob and draws its stroke, once, when it is mounted: show it with `v-if`, or change its `key` to
 * play it again. Tone is positive. `size` sm is 16 px (inline with text), md 24, lg 40. `label` names it for assistive tech
 * (the moment's own words: "Đã lưu"); without it the tick is decorative and hidden from them, because the text beside it already says it.
 * Reduced motion and low-power mode show the finished tick.
 */
const props = withDefaults(defineProps<{ size?: 'sm' | 'md' | 'lg'; label?: string }>(), {
  size: 'md',
  label: undefined,
});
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
