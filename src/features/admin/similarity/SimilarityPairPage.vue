<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import QueryState from '@/components/QueryState.vue';
import StatePanel from '@/components/StatePanel.vue';
import AppButton from '@/components/ui/AppButton.vue';
import Chip from '@/components/ui/Chip.vue';
import StatGrid from '@/components/ui/StatGrid.vue';
import type { StatItem } from '@/components/ui/StatGrid.vue';
import SkeletonBlock from '@/components/SkeletonBlock.vue';
import { translate } from '@/i18n';
import { formatNumber } from '@/lib/format';
import { useLocaleStore } from '@/stores/locale.store';
import AdminPageHeader from '../ui/AdminPageHeader.vue';
import { shortId } from '../ui/short-id';
import FragmentList from './FragmentList.vue';
import PairSourcePane from './PairSourcePane.vue';
import { fragmentOfLine, lineIdOf, percentText } from './similarity-pairs';
import { useSimilarityPairQuery } from './similarity.queries';
import { isNotFound } from '../ui/admin-errors';

const route = useRoute();
const router = useRouter();
const { t } = useI18n();
const locale = useLocaleStore();
const pairId = computed(() => String(route.params.pairId));
const pair = useSimilarityPairQuery(pairId);
const detail = computed(() => pair.data.value);
const isMissing = computed(() => isNotFound(pair.error.value));
const activeFragment = ref<number | null>(null);

const leftFragmentOf = computed(() => fragmentOfLine(detail.value?.fragments ?? [], 'left'));
const rightFragmentOf = computed(() => fragmentOfLine(detail.value?.fragments ?? [], 'right'));
const count = (value: number) => formatNumber(value, locale.locale);
/**
 * A similarity this high is near-certain copying: its chip turns red (the percent is in the chip,
 * so colour never stands alone).
 */
const COPY_THRESHOLD = 0.9;
const facts = computed<StatItem[]>(() => {
  const pairDetail = detail.value;
  if (!pairDetail) return [];
  return [
    { label: t('admin.similarity.pair.stats.problem'), value: pairDetail.problemCode },
    { label: t('admin.similarity.pair.stats.language'), value: pairDetail.language },
    {
      label: t('admin.similarity.pair.stats.longest'),
      value: t('admin.similarity.pairs.kgram', { count: count(pairDetail.longestFragment) }),
    },
    { label: t('admin.similarity.pair.stats.overlap'), value: count(pairDetail.totalOverlap) },
    {
      label: t('admin.similarity.pair.stats.fragments'),
      value: t('admin.similarity.pair.stats.fragmentsLimit', {
        count: count(pairDetail.fragmentCount),
      }),
    },
  ];
});
const backToStart = () => router.push({ name: 'admin-similarity' });
const trail = computed(() => [
  { label: detail.value?.problemCode ?? '', mono: true },
  { label: translate('admin.similarity.pair.crumbPair') },
]);

/** Brings the first line of a fragment into view on both sides; each side's pane scrolls with it. */
function selectFragment(index: number) {
  const fragment = detail.value?.fragments[index];
  if (!fragment) return;
  activeFragment.value = index;
  document
    .getElementById(lineIdOf('left', fragment.leftStart))
    ?.scrollIntoView({ block: 'center' });
  document
    .getElementById(lineIdOf('right', fragment.rightStart))
    ?.scrollIntoView({ block: 'center' });
}
</script>

<template>
  <StatePanel
    v-if="isMissing"
    kind="notFound"
    :title="$t('admin.similarity.pair.notFound')"
    is-page-heading
  >
    <AppButton @click="backToStart">{{ $t('admin.similarity.notFound.back') }}</AppButton>
  </StatePanel>
  <QueryState
    v-else
    :loading="pair.isPending.value"
    :error="pair.error.value"
    @retry="pair.refetch()"
  >
    <template #skeleton><SkeletonBlock class="h-96 w-full" /></template>
    <div v-if="detail" class="flex flex-col gap-6">
      <AdminPageHeader
        :trail="trail"
        :title="`${detail.left.username} ↔ ${detail.right.username}`"
        :lead="
          $t('admin.similarity.pair.lead', {
            problemCode: detail.problemCode,
            runId: shortId(detail.runId),
          })
        "
      >
        <template #meta>
          <Chip :tone="detail.similarity >= COPY_THRESHOLD ? 'danger' : 'neutral'">
            {{ $t('admin.similarity.pair.stats.similarity') }} {{ percentText(detail.similarity) }}
          </Chip>
        </template>
        <template #actions>
          <AppButton :to="{ name: 'admin-similarityPairs', params: { runId: detail.runId } }">
            {{ $t('admin.similarity.pair.backToList') }}
          </AppButton>
        </template>
      </AdminPageHeader>
      <StatGrid :items="facts" />
      <FragmentList
        :fragments="detail.fragments"
        :active-index="activeFragment"
        @select="selectFragment"
      />
      <div class="grid gap-6 lg:grid-cols-2">
        <PairSourcePane
          data-testid="pane-left"
          side="left"
          :source="detail.left"
          :fragment-of="leftFragmentOf"
        />
        <PairSourcePane
          data-testid="pane-right"
          side="right"
          :source="detail.right"
          :fragment-of="rightFragmentOf"
        />
      </div>
    </div>
  </QueryState>
</template>
