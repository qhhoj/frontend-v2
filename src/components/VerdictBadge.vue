<script setup lang="ts">
import type { Verdict } from '@/lib/verdicts';
import { VERDICT_TONE_CLASSES } from '@/lib/verdicts';
import { BADGE_CLASSES } from '@/components/ui/badge-classes';

/**
 * The verdict's code in a shadcn Badge (the `Chip` recipe), round for `md` and a pill for `sm`, on
 * the verdict's own colour pair.
 */
withDefaults(defineProps<{ verdict: Verdict; size?: 'md' | 'sm' }>(), { size: 'md' });
</script>

<template>
  <span
    :class="[
      BADGE_CLASSES,
      'justify-center border-transparent font-mono text-caption leading-4 font-bold',
      VERDICT_TONE_CLASSES[verdict.tone],
      size === 'md' ? 'size-10 rounded-full p-0' : 'h-7 min-w-7 rounded-pill px-2',
    ]"
    :title="$t(verdict.labelKey)"
  >
    <span aria-hidden="true">{{ verdict.code }}</span>
    <span class="sr-only">{{ $t(verdict.labelKey) }}</span>
  </span>
</template>
