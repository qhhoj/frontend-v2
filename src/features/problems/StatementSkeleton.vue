<script setup lang="ts">
import Card from '@/components/ui/Card.vue';
import SkeletonBlock from '@/components/SkeletonBlock.vue';

/** Three paragraphs of three lines in the statement's text size; the editorial reuses it. */
const PARAGRAPHS = 3;
const LINES = 3;
</script>

<template>
  <Card as="div" padding="lg" data-testid="statement-card">
    <div data-skeleton-region="statement" class="flex flex-col gap-4 text-sm leading-[1.75]">
      <p v-for="paragraph in PARAGRAPHS" :key="paragraph">
        <template v-for="line in LINES" :key="line">
          <SkeletonBlock text class="w-full" /><br />
        </template>
      </p>
    </div>
  </Card>
</template>
