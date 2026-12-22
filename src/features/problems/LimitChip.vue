<script setup lang="ts">
import type { Component } from 'vue';
import { BADGE_CLASSES } from '@/components/ui/badge-classes';

/** A limit of the problem as a pill in its own colour. The kit `Chip` has no tones for limits. */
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
