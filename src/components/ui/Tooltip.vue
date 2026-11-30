<!-- eslint-disable vue/multi-word-component-names -- the kit names primitives by role (docs/design-language.md). -->
<script setup lang="ts">
import { computed, inject } from 'vue';
import {
  Tooltip as ShadcnTooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/shadcn/tooltip';
import { useMediaQuery } from '@/lib/use-media-query';
import { TOOLTIP_PROVIDED } from './tooltip-context';

/**
 * A hover and focus hint over its trigger (shadcn-vue's Tooltip on Reka UI, motion: transitions.dev 17). The trigger is the one
 * element in the default slot and keeps its own accessible name: the tooltip is a visual hint, not the name (the trigger carries
 * `aria-label` or visible text), so never rely on it alone for a control that has no text. `label` is the hint (already
 * translated). It does nothing on a touch screen (no hover) and renders the trigger alone when there is no `TooltipProvider`
 * above it or `label` is empty. `side` is where it opens first (it flips when there is no room).
 */
const props = withDefaults(
  defineProps<{ label?: string; side?: 'top' | 'right' | 'bottom' | 'left' }>(),
  { label: undefined, side: 'top' },
);
const provided = inject(TOOLTIP_PROVIDED, false);
const noHover = useMediaQuery('(hover: none)');
const active = computed(() => provided && Boolean(props.label) && !noHover.value);
</script>

<template>
  <ShadcnTooltip v-if="active">
    <TooltipTrigger as-child><slot /></TooltipTrigger>
    <TooltipContent
      :side="side"
      :side-offset="6"
      class="t-tt rounded-cell border border-border px-2.5 py-1.5 text-caption font-medium shadow-md [&_svg]:hidden!"
    >
      {{ label }}
    </TooltipContent>
  </ShadcnTooltip>
  <slot v-else />
</template>
