<script setup lang="ts">
import { computed } from 'vue';
import AnimatedNumber from '@/components/ui/AnimatedNumber.vue';
import Chip from '@/components/ui/Chip.vue';
import StatGrid from '@/components/ui/StatGrid.vue';
import type { StatItem } from '@/components/ui/StatGrid.vue';
import type { OverviewTileSpec } from './overview-tiles';

/**
 * The dashboard's one strip: the figures that come first (what waits for staff, in the settled order), as `StatGrid` tiles
 * with animated numbers. Each figure still links to its filtered list (the number is the link; its link line is read by
 * screen readers), and a figure that needs attention says so in words too, not by colour alone.
 */
const props = defineProps<{ tiles: readonly OverviewTileSpec[] }>();

const toneOf = (tile: OverviewTileSpec): StatItem['tone'] => {
  if (tile.tone === 'destructive') return 'danger';
  if (tile.tone === 'positive') return 'success';
  return tile.needsAttention ? 'warning' : undefined;
};
const items = computed<StatItem[]>(() =>
  props.tiles.map((tile) => ({
    label: tile.label,
    value: tile.value ?? '…',
    tone: toneOf(tile),
    hint: tile.detail,
  })),
);
const tileOf = (item: StatItem) => props.tiles.find((tile) => tile.label === item.label);
const hasCount = (tile: OverviewTileSpec) => typeof tile.value === 'number' && tile.value > 0;
</script>

<template>
  <section v-if="tiles.length" aria-labelledby="admin-overview-title" class="flex flex-col gap-3">
    <h2 id="admin-overview-title" class="text-title font-semibold">
      {{ $t('admin.shell.overview.title') }}
    </h2>
    <StatGrid :items="items" mode="stat" :cols="4" animated>
      <template #value="{ item }">
        <template v-if="tileOf(item)">
          <span class="inline-flex flex-wrap items-center gap-x-2 gap-y-1">
            <RouterLink
              :to="tileOf(item)!.to"
              :data-attention="tileOf(item)!.needsAttention || undefined"
              class="rounded-control hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              <AnimatedNumber v-if="typeof item.value === 'number'" :value="item.value" />
              <template v-else>{{ item.value }}</template>
              <span class="sr-only">
                {{
                  hasCount(tileOf(item)!)
                    ? tileOf(item)!.linkText
                    : $t('admin.shell.overview.links.open')
                }}
              </span>
            </RouterLink>
            <Chip v-if="tileOf(item)!.needsAttention" tone="warning">
              {{ $t('admin.shell.overview.attention') }}
            </Chip>
          </span>
        </template>
      </template>
    </StatGrid>
  </section>
</template>
