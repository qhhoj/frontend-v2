<script setup lang="ts">
import { ArrowRight } from 'lucide-vue-next';
import AnimatedNumber from '@/components/ui/AnimatedNumber.vue';
import Chip from '@/components/ui/Chip.vue';
import type { OverviewTileSpec } from './overview-tiles';

/**
 * One of the figures after the strip, as a row of the "more figures" card: icon, label, the figure (amber, red or green by its
 * meaning) and an arrow, the whole row a link to its filtered list. A figure that needs attention carries the chip too.
 */
const props = defineProps<{ tile: OverviewTileSpec }>();

/** Literal classes for Tailwind: amber needs attention, red is failing, green is healthy, none is idle. */
const VALUE_TONES = {
  warning: 'text-warning',
  destructive: 'text-destructive',
  positive: 'text-positive',
  none: '',
} as const;
const valueTone = () => props.tile.tone ?? (props.tile.needsAttention ? 'warning' : 'none');
</script>

<template>
  <li>
    <RouterLink
      :to="tile.to"
      :data-attention="tile.needsAttention || undefined"
      class="flex min-h-11 items-center gap-3 rounded-control py-2 text-sm hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
    >
      <component :is="tile.icon" aria-hidden="true" class="size-4 shrink-0 text-muted-foreground" />
      <span class="min-w-0 flex-1">
        <span class="block font-medium">{{ tile.label }}</span>
        <span v-if="tile.detail" class="block text-meta text-muted-foreground">{{
          tile.detail
        }}</span>
      </span>
      <Chip v-if="tile.needsAttention" tone="warning">
        {{ $t('admin.shell.overview.attention') }}
      </Chip>
      <span class="font-mono font-semibold tabular-nums" :class="VALUE_TONES[valueTone()]">
        <AnimatedNumber v-if="typeof tile.value === 'number'" :value="tile.value" />
        <template v-else>{{ tile.value ?? '…' }}</template>
      </span>
      <ArrowRight aria-hidden="true" class="size-4 shrink-0 text-muted-foreground" />
      <span class="sr-only">{{ tile.linkText }}</span>
    </RouterLink>
  </li>
</template>
