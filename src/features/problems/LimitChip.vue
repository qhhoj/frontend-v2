<script setup lang="ts">
import type { Component } from 'vue';
import { BADGE_CLASSES } from '@/components/ui/badge-classes';

/**
 * A limit of the problem (time, memory, points) as a pill in the limit's own tone. Same shape as `Chip size="md"`; the kit chip
 * has no limit tones, so this one wears the limit token pairs itself. The icon and the value say it; colour repeats it.
 */
type Kind = 'time' | 'memory' | 'points';
defineProps<{ kind: Kind; icon: Component }>();
const TONES: Record<Kind, string> = {
  time: 'bg-limit-time-bg text-limit-time',
  memory: 'bg-limit-memory-bg text-limit-memory',
  points: 'bg-limit-points-bg text-limit-points',
};
</script>

<template>
  <span
    :class="[
      BADGE_CLASSES,
      'h-7 max-w-full rounded-pill border-transparent px-2.5 text-meta leading-4.5 font-semibold [&_svg]:size-4',
      TONES[kind],
    ]"
  >
    <component :is="icon" aria-hidden="true" class="shrink-0" :stroke-width="1.75" />
    <span class="truncate"><slot /></span>
  </span>
</template>
