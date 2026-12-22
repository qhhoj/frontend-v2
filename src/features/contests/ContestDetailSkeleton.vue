<script setup lang="ts">
import Card from '@/components/ui/Card.vue';
import { computed } from 'vue';
import SkeletonBlock from '@/components/SkeletonBlock.vue';
import SplitLayout from '@/components/ui/SplitLayout.vue';
import { useSessionStore } from '@/stores/session.store';

const session = useSessionStore();
/** Signed-in viewers get the short-link button beside the action. */
const hasActionRow = computed(() => session.status === 'authenticated');
</script>

<template>
  <!-- Line boxes mirror ContestHeaderCard: the header (title, chips, actions, tabs), then the time strip. -->
  <div class="flex flex-col gap-6">
    <div data-skeleton-region="contest-header">
      <div class="page-title">
        <SkeletonBlock text class="w-3/4" />
      </div>
      <div class="mt-1 flex flex-wrap items-center gap-2">
        <SkeletonBlock pill class="h-7 w-28" />
        <SkeletonBlock pill class="h-6 w-16" />
        <SkeletonBlock pill class="h-6 w-24" />
      </div>
      <div class="mt-3 flex flex-wrap items-center gap-2">
        <SkeletonBlock pill class="h-(--qh-control) w-28" />
        <SkeletonBlock v-if="hasActionRow" pill class="h-(--qh-control) w-(--qh-control)" />
      </div>
      <div data-skeleton-region="tabs" class="mt-3 md:mt-4">
        <SkeletonBlock pill class="h-11 w-96 max-w-full" />
      </div>
    </div>
    <Card
      as="div"
      padding="md"
      data-skeleton-region="contest-time"
      class="grid gap-4 md:grid-cols-[auto_minmax(0,1fr)] md:items-center md:gap-8"
    >
      <div data-skeleton-region="countdown" class="flex items-center gap-3">
        <!-- The stopwatch Bit box: 32 rows of 3 px on a phone; from md up a running contest's
             notice-size Bit and timer (98 px). -->
        <SkeletonBlock round class="size-24 shrink-0 md:size-[98px]" />
        <div class="flex min-w-0 flex-1 flex-col">
          <p class="text-caption"><SkeletonBlock text class="w-20" /></p>
          <p class="font-mono text-stat leading-tight md:text-hero">
            <SkeletonBlock text class="w-48" />
          </p>
        </div>
      </div>
      <!-- The bar, its two end labels, then the length line. -->
      <div class="flex flex-col gap-1.5">
        <SkeletonBlock class="h-2 w-full" />
        <p class="text-caption"><SkeletonBlock text class="w-full" /></p>
        <p class="text-sm"><SkeletonBlock text class="w-80 max-w-full" /></p>
      </div>
    </Card>
    <SplitLayout :aside-first-below-lg="false">
      <Card as="div" data-skeleton-region="problems" class="flex flex-col px-5">
        <div v-for="row in 3" :key="row" class="py-3">
          <SkeletonBlock text class="w-full" />
        </div>
      </Card>
      <template #aside>
        <Card as="div" data-skeleton-region="rules" padding="md">
          <SkeletonBlock text class="w-40" />
        </Card>
      </template>
    </SplitLayout>
  </div>
</template>
