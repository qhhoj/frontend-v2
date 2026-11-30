<script setup lang="ts">
import Card from '@/components/ui/Card.vue';
import SkeletonBlock from '@/components/SkeletonBlock.vue';
import { useSessionStore } from '@/stores/session.store';

/** Mirrors the rail's cards (submit; "my submissions" for a signed-in viewer; links): keep their box sizes in sync. */
const session = useSessionStore();
</script>

<template>
  <div class="flex flex-col gap-6">
    <Card padding="md">
      <SkeletonBlock text class="mb-4 w-1/2 text-title" />
      <div class="flex flex-col gap-3">
        <SkeletonBlock pill class="h-(--qh-control) w-full" />
        <SkeletonBlock text class="w-3/4 text-meta" />
      </div>
    </Card>
    <Card v-if="session.status === 'authenticated'" padding="md">
      <SkeletonBlock text class="mb-4 w-1/2 text-title" />
      <SkeletonBlock v-for="row in 3" :key="row" class="h-11" />
    </Card>
    <Card padding="md">
      <SkeletonBlock text class="mb-4 w-1/3 text-title" />
      <SkeletonBlock v-for="row in 3" :key="row" class="h-11" />
    </Card>
  </div>
</template>
