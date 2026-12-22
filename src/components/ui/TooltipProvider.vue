<script setup lang="ts">
import { provide } from 'vue';
import { TooltipProvider as ShadcnTooltipProvider } from '@/components/shadcn/tooltip';
import { TOOLTIP_PROVIDED } from './tooltip-context';

/** Tells every `AttachedTooltip` it may open. Mounted once, in App.vue. */
provide(TOOLTIP_PROVIDED, true);
</script>

<template>
  <ShadcnTooltipProvider :delay-duration="300" :skip-delay-duration="400">
    <slot />
  </ShadcnTooltipProvider>
</template>
