<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import StatGrid from '@/components/ui/StatGrid.vue';
import type { StatItem } from '@/components/ui/StatGrid.vue';
import { useLiveActivityQuery } from './live-activity.queries';

/** Who is online now, as one strip above the log: the counts change while the page is open, so they animate. */
const { t } = useI18n();
const live = useLiveActivityQuery(1);
const items = computed<StatItem[]>(() => [
  { label: t('admin.activity.live.signedIn'), value: live.data.value?.authenticatedUsers ?? 0 },
  { label: t('admin.activity.live.guests'), value: live.data.value?.anonymousVisitors ?? 0 },
  { label: t('admin.activity.live.bots'), value: live.data.value?.bots ?? 0 },
]);
</script>

<template>
  <section data-testid="live-counts" :aria-label="$t('admin.activity.live.heading')">
    <StatGrid :items="items" mode="stat" :cols="3" animated />
  </section>
</template>
