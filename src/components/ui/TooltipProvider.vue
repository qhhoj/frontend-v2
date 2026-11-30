<script setup lang="ts">
import { provide } from 'vue';
import { TooltipProvider as ShadcnTooltipProvider } from '@/components/shadcn/tooltip';
import { TOOLTIP_PROVIDED } from './tooltip-context';

/**
 * The one provider of every `Tooltip`, mounted once in App.vue. A tooltip opens after a short hover or on keyboard focus, and a
 * second one opened within `skipDelayDuration` shows at once (moving along a toolbar), the nearest to the recipe's bubble that
 * travels between triggers.
 */
provide(TOOLTIP_PROVIDED, true);
</script>

<template>
  <ShadcnTooltipProvider :delay-duration="300" :skip-delay-duration="400">
    <slot />
  </ShadcnTooltipProvider>
</template>
