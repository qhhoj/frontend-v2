<script setup lang="ts">
import { ArrowRight } from 'lucide-vue-next';
import { computed } from 'vue';
import type { Component } from 'vue';
import type { RouteLocationRaw } from 'vue-router';
import AdminChip from '../../ui/AdminChip.vue';
import { CARD } from '../../ui/controls';

/**
 * One figure on the dashboard, linking to its filtered list: `value` null is not loaded yet. A `needsAttention` figure gets
 * a caution border, a larger accent figure (the others are one step smaller) and a "Cần xử lý" chip, so the state never rests on colour alone. `linkText` says
 * where the tile goes ("Xem 3 phiếu →"), so it reads as a link.
 */
const props = defineProps<{
  icon: Component;
  label: string;
  value: string | number | null;
  detail?: string;
  to: RouteLocationRaw;
  needsAttention?: boolean;
  tone?: 'destructive' | 'positive';
  /** The link line for a count above zero ("Xem 3 phiếu"); at zero, while loading or for a text value it reads "Mở danh sách". */
  linkText: string;
}>();
/** Amber needs attention, red is failing, green is healthy, none is idle (literal classes for Tailwind). */
const TONES = {
  warning: { edge: 'border-warning', icon: 'text-warning', value: 'text-warning' },
  destructive: { edge: 'border-destructive', icon: 'text-destructive', value: 'text-destructive' },
  positive: { edge: '', icon: 'text-positive', value: 'text-positive' },
  none: { edge: '', icon: 'text-muted-foreground', value: '' },
} as const;
const look = computed(() => TONES[props.tone ?? (props.needsAttention ? 'warning' : 'none')]);
const hasCount = computed(() => typeof props.value === 'number' && props.value > 0);
</script>

<template>
  <li class="min-w-0">
    <RouterLink
      :to="to"
      :class="[
        CARD,
        'flex h-full min-w-0 flex-col gap-1 p-4 wrap-anywhere hover:bg-accent',
        look.edge,
      ]"
      :data-attention="needsAttention || undefined"
    >
      <span class="flex items-center gap-2 text-sm text-muted-foreground">
        <component
          :is="icon"
          aria-hidden="true"
          class="size-4 shrink-0"
          :class="look.icon"
          :stroke-width="1.75"
        />{{ label }}
      </span>
      <span class="flex items-baseline gap-2">
        <span
          class="leading-9 font-semibold tabular-nums"
          :class="[needsAttention ? 'text-stat' : 'text-section', look.value]"
        >
          {{ value ?? '…' }}
        </span>
        <AdminChip v-if="needsAttention" tone="caution">
          {{ $t('admin.shell.overview.attention') }}
        </AdminChip>
      </span>
      <span v-if="detail" class="text-caption leading-4 text-muted-foreground">{{ detail }}</span>
      <span
        class="mt-auto inline-flex items-center gap-1 pt-1 text-sm font-semibold text-primary-text"
      >
        {{ hasCount ? linkText : $t('admin.shell.overview.links.open') }}
        <ArrowRight aria-hidden="true" class="size-3.5" />
      </span>
    </RouterLink>
  </li>
</template>
