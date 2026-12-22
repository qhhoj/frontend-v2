<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import type { ContestSummary } from '@/api/types/contests';
import PageHeader from '@/components/ui/PageHeader.vue';
import ContestChips from './ContestChips.vue';
import ContestTabs from './ContestTabs.vue';
import PhasePill from './PhasePill.vue';

/** The header of a contest's sub-page. `#actions` holds the page's one primary button. */
const props = defineProps<{
  contest: ContestSummary;
  /**
   * Set for a page about something inside the contest. The contest then becomes a crumb and the way
   * back.
   */
  title?: string;
  lead?: string;
  /** The tab to light on a page that is not a tab's own route. */
  current?: string;
}>();
const { t } = useI18n();
const listTo = { name: 'contests' };
const contestTo = computed(() => ({ name: 'contest', params: { key: props.contest.key } }));
const crumbs = computed(() =>
  props.title
    ? [
        { label: t('contests.title'), to: listTo },
        { label: props.contest.name, to: contestTo.value },
        { label: props.title },
      ]
    : [{ label: t('contests.title'), to: listTo }, { label: props.contest.name }],
);
const back = computed(() =>
  props.title
    ? { to: contestTo.value, label: props.contest.name }
    : { to: listTo, label: t('contests.title') },
);
</script>

<template>
  <PageHeader
    data-testid="contest-header"
    :title="title ?? contest.name"
    :lead="lead"
    :crumbs="crumbs"
    :back="back"
  >
    <template #meta>
      <PhasePill :phase="contest.phase" />
      <ContestChips :contest="contest" />
      <slot name="meta" />
    </template>
    <template v-if="$slots.actions" #actions><slot name="actions" /></template>
    <template #tabs>
      <ContestTabs :contest-key="contest.key" :phase="contest.phase" :current="current" in-header />
    </template>
  </PageHeader>
</template>
