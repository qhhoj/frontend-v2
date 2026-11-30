<script setup lang="ts">
import { computed } from 'vue';
import ProgressBar from '@/components/ui/ProgressBar.vue';
import { meterPercent } from '@/lib/quota';

/** Above this share a meter turns warning (pages/admin.md, "Quotas"); at 100 % and over it turns danger. */
const WARNING_PERCENT = 80;
const FULL_PERCENT = 100;

/**
 * One quota meter in a table cell: "164 / 200 · 82 %" over a thin bar. The text carries the state; the bar's colour only
 * repeats it. An unlimited organization shows "164 / Không giới hạn" and no bar.
 */
const props = defineProps<{
  used: number;
  limit: number;
  unlimited: boolean;
  /** The meter's accessible name ("Tín dụng tháng của THPT …"). */
  label: string;
  format: (value: number) => string;
}>();
const share = computed(() => meterPercent({ used: props.used, limit: props.limit }));
const tone = computed(() => {
  if (share.value.percent >= FULL_PERCENT) return 'danger' as const;
  if (share.value.percent > WARNING_PERCENT) return 'warning' as const;
  return 'accent' as const;
});
const TEXT_CLASSES = {
  danger: 'text-destructive',
  warning: 'text-warning',
  accent: 'text-muted-foreground',
};
</script>

<template>
  <span class="flex min-w-36 flex-col gap-1">
    <span class="font-mono text-sm whitespace-nowrap tabular-nums">
      {{ format(used) }} /
      <template v-if="unlimited">
        <span data-testid="quota-unlimited-label">{{ $t('admin.quota.unlimited') }}</span>
      </template>
      <template v-else>
        {{ format(limit) }}
        <span class="font-semibold" :class="TEXT_CLASSES[tone]"
          >· {{ $t('admin.quota.percent', { percent: share.percent }) }}</span
        >
      </template>
    </span>
    <ProgressBar v-if="!unlimited" :value="share.barPercent" :tone="tone" :label="label" />
  </span>
</template>
