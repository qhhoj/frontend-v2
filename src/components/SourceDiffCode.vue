<script setup lang="ts">
import type { Segment } from '@/lib/line-diff';

/** One line of code in `SourceDiff.vue`: the changed words marked, then what else is true of the line. */
defineProps<{
  segments: Segment[];
  side: 'left' | 'right';
  isMoved: boolean;
  isWhitespaceOnly: boolean;
}>();
const WORD = {
  left: 'rounded-cell bg-verdict-wa-bg font-bold text-verdict-wa',
  right: 'rounded-cell bg-verdict-ac-bg font-bold text-verdict-ac',
};
</script>

<template>
  <span
    v-for="(part, partIndex) in segments"
    :key="partIndex"
    :data-word="part.isChanged ? 'changed' : undefined"
    :class="part.isChanged ? WORD[side] : ''"
    >{{ part.text }}</span
  ><span
    v-if="isMoved"
    class="ml-2 rounded-pill border border-border px-2 font-body text-caption leading-4 text-muted-foreground"
    >{{ $t('sourceDiff.moved') }}</span
  ><span
    v-if="isWhitespaceOnly"
    class="ml-2 rounded-pill border border-border px-2 font-body text-caption leading-4 text-muted-foreground"
    >{{ $t('sourceDiff.whitespaceOnly') }}</span
  >
</template>
