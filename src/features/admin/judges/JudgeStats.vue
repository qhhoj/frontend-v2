<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import StatGrid from '@/components/ui/StatGrid.vue';
import type { StatItem } from '@/components/ui/StatGrid.vue';
import { formatNumber } from '@/lib/format';
import { useLocaleStore } from '@/stores/locale.store';
import type { JudgeStats } from './judge-stats';

/**
 * One strip of figures: judges online, mean load, blocked and disabled (the list's status filter
 * sits in its filter bar).
 */
const props = defineProps<{ stats: JudgeStats }>();
const { t } = useI18n();
const locale = useLocaleStore();
const items = computed<StatItem[]>(() => [
  {
    label: t('admin.judges.stats.online'),
    value: props.stats.online,
    hint: t('admin.judges.stats.ofTotal', { total: props.stats.total }),
    tone: props.stats.online > 0 ? 'success' : undefined,
  },
  {
    label: t('admin.judges.stats.load'),
    value:
      props.stats.meanLoad === null
        ? t('admin.judges.stats.noLoad')
        : formatNumber(props.stats.meanLoad, locale.locale, 2),
  },
  {
    label: t('admin.judges.stats.blocked'),
    value: props.stats.blocked,
    tone: props.stats.blocked > 0 ? 'danger' : undefined,
  },
  {
    label: t('admin.judges.stats.disabled'),
    value: props.stats.disabled,
    tone: props.stats.disabled > 0 ? 'warning' : undefined,
  },
]);
</script>

<template>
  <section data-testid="judge-stats" :aria-label="$t('admin.judges.stats.label')">
    <StatGrid :items="items" :cols="4" mode="stat" animated />
  </section>
</template>
