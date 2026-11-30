<script setup lang="ts">
import { computed } from 'vue';
import { TIER_TEXT_CLASSES } from '@/lib/tier-classes';
import AnimatedNumber from './AnimatedNumber.vue';
import { CARD_VARIANTS } from './Card.variants';
import type { TierColor } from '@/lib/rating-tiers';

/**
 * `tone` colours the value; the palette is kept small on purpose: the status vocabulary of Chip and Notice, or a rating
 * tier (a rating or a title). `positive`/`negative` are the old names of `success`/`danger`.
 */
export type StatTone =
  'accent' | 'success' | 'danger' | 'warning' | 'info' | 'positive' | 'negative' | TierColor;

export interface StatItem {
  label: string;
  value: string | number;
  tone?: StatTone;
  hint?: string;
}

const props = withDefaults(
  defineProps<{
    items: StatItem[];
    /** Columns from 640 px up; phones get at most two. Unset, tiles fit as many as the width allows. */
    cols?: 2 | 3 | 4;
    /** `fact`: plain label/value pairs. `stat`: big mono numbers in tinted tiles. */
    mode?: 'fact' | 'stat';
    /** Numeric values go through `AnimatedNumber` (subtle): a figure that changes while the page is open is seen changing. Text values stay text. */
    animated?: boolean;
  }>(),
  { cols: undefined, mode: 'fact', animated: false },
);

const COLUMNS = {
  2: 'grid-cols-2',
  3: 'grid-cols-2 sm:grid-cols-3',
  4: 'grid-cols-2 sm:grid-cols-4',
} as const;
const AUTO_COLUMNS = 'grid-cols-[repeat(auto-fit,minmax(6.5rem,1fr))]';

const TONES: Record<StatTone, string> = {
  accent: 'text-primary-text',
  success: 'text-positive',
  danger: 'text-destructive',
  positive: 'text-positive',
  negative: 'text-destructive',
  warning: 'text-warning',
  info: 'text-info',
  ...TIER_TEXT_CLASSES,
};

const MODES = {
  fact: {
    item: 'min-w-0',
    value: 'mt-1 text-title leading-5.5 font-semibold',
  },
  stat: {
    item: `min-w-0 ${CARD_VARIANTS.inset} p-4`,
    value: 'mt-1 font-mono text-stat leading-none font-semibold tabular-nums',
  },
} as const;

const gridClass = computed(() => (props.cols ? COLUMNS[props.cols] : AUTO_COLUMNS));
const look = computed(() => MODES[props.mode]);
</script>

<template>
  <dl class="m-0 grid gap-3" :class="gridClass">
    <div v-for="item in items" :key="item.label" :class="look.item">
      <dt class="text-meta leading-4.5 text-muted-foreground">{{ item.label }}</dt>
      <dd class="m-0" :class="[look.value, item.tone && TONES[item.tone]]">
        <!-- A rich value (a rating with its delta chip): the slot replaces the plain text, the tone still colours it. -->
        <slot name="value" :item="item">
          <AnimatedNumber v-if="animated && typeof item.value === 'number'" :value="item.value" />
          <template v-else>{{ item.value }}</template>
        </slot>
      </dd>
      <dd v-if="item.hint" class="m-0 mt-1 text-meta leading-4.5 text-muted-foreground">
        {{ item.hint }}
      </dd>
    </div>
  </dl>
</template>
