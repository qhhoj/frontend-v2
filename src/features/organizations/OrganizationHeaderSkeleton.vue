<script setup lang="ts">
import SkeletonBlock from '@/components/SkeletonBlock.vue';
</script>

<template>
  <section data-skeleton-region="organization-header" class="flex flex-col gap-3">
    <div class="flex min-w-0 items-center gap-3">
      <SkeletonBlock class="size-12 shrink-0" />
      <div class="flex min-w-0 flex-1 flex-col gap-1">
        <div class="page-title">
          <SkeletonBlock text class="w-3/5" />
        </div>
        <p class="min-h-5 text-meta"><SkeletonBlock text class="w-3/4" /></p>
      </div>
    </div>
    <SkeletonBlock pill class="h-(--qh-control) w-full md:w-3/4" />
  </section>
</template>
