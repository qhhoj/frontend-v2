<script setup lang="ts">
import SkeletonBlock from '@/components/SkeletonBlock.vue';

/**
 * Shaped like the loaded header: the avatar, the title, the tier chip and the joined line, then the tabs. Organization chips and
 * own or staff actions are data-dependent and are not drawn.
 */
const TAB_COUNT = 5;
</script>

<template>
  <div data-testid="profile-header" class="flex flex-col gap-4">
    <div data-skeleton-region="header" class="flex items-center gap-3">
      <SkeletonBlock class="size-24" round />
      <div class="flex min-w-0 flex-col gap-2">
        <SkeletonBlock class="h-8 w-48" />
        <SkeletonBlock class="h-7 w-64" pill />
      </div>
    </div>
    <div data-skeleton-region="tabs" class="flex gap-2 overflow-hidden">
      <SkeletonBlock
        v-for="index in TAB_COUNT"
        :key="index"
        class="min-h-(--qh-control) w-28 shrink-0"
        pill
      />
    </div>
  </div>
</template>
