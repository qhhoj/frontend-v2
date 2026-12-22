<script setup lang="ts">
import SkeletonBlock from '@/components/SkeletonBlock.vue';

/**
 * Mirrors `ProblemHeader.vue` (crumbs, title, chips, lead) and the tab row under it: keep its boxes
 * and text classes in sync.
 */
const TAB_COUNT = 2;
const META_CHIPS = 4;
</script>

<template>
  <div data-testid="problem-header">
    <p data-skeleton-region="crumbs" class="hidden text-meta md:block">
      <SkeletonBlock text class="w-40" />
    </p>
    <div data-skeleton-region="title" class="page-title">
      <SkeletonBlock text class="w-3/4" />
    </div>
    <div data-skeleton-region="meta" class="mt-1 flex flex-wrap gap-2">
      <SkeletonBlock v-for="index in META_CHIPS" :key="index" pill class="h-7 w-20" />
    </div>
    <div data-skeleton-region="tabs" class="mt-3 flex flex-wrap gap-2 md:mt-4">
      <SkeletonBlock v-for="index in TAB_COUNT" :key="index" pill class="h-(--qh-control) w-24" />
    </div>
  </div>
</template>
