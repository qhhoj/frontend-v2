<script setup lang="ts">
import PageHeader from '@/components/ui/PageHeader.vue';
import { computed, ref } from 'vue';
import { useRoute } from 'vue-router';
import EmptyState from '@/components/EmptyState.vue';
import Card from '@/components/ui/Card.vue';
import FilterBar from '@/components/ui/FilterBar.vue';
import QueryState from '@/components/QueryState.vue';
import { ApiError } from '@/api/client';
import { showsCellTime } from '@/lib/ranking-cells';
import type { RankingContext } from '@/lib/ranking-cells';
import { useLocaleStore } from '@/stores/locale.store';
import RankingSkeleton from './RankingSkeleton.vue';
import RankingTable from './RankingTable.vue';
import { usePublicRankingQuery } from './contests.queries';

const route = useRoute();
const locale = useLocaleStore();
const { data, isPending, error, refetch } = usePublicRankingQuery(() => String(route.params.token));
const search = ref('');
const rows = computed(() => {
  const needle = search.value.trim().toLocaleLowerCase();
  const all = data.value?.ranking.rows ?? [];
  return needle ? all.filter((row) => row.user.username.toLocaleLowerCase().includes(needle)) : all;
});
const isMissing = computed(() => error.value instanceof ApiError && error.value.status === 404);
const context = computed<RankingContext | null>(() => {
  const contest = data.value?.contest;
  if (!contest) return null;
  return {
    formatName: contest.formatName,
    pointsPrecision: contest.pointsPrecision,
    locale: locale.locale,
    showsTime: showsCellTime(contest.formatName, contest.formatConfig),
  };
});
</script>

<template>
  <div class="page-column">
    <Card v-if="isMissing" as="div">
      <EmptyState data-testid="public-ranking-missing">
        <strong class="block text-foreground">{{ $t('ranking.public.notFoundTitle') }}</strong>
        {{ $t('ranking.public.notFoundBody') }}
      </EmptyState>
    </Card>
    <QueryState v-else :loading="isPending" :error="error" @retry="refetch()">
      <template #skeleton><RankingSkeleton :problem-count="4" :has-time-column="false" /></template>
      <template v-if="data && context">
        <PageHeader :title="data.contest.name">
          <template #meta>{{ $t('ranking.public.subtitle') }}</template>
        </PageHeader>
        <FilterBar
          v-if="data.ranking.rows.length"
          v-model:search="search"
          :search-label="$t('ranking.searchLabel')"
        />
        <Card v-if="!data.ranking.rows.length" as="div">
          <EmptyState>{{ $t('ranking.empty') }}</EmptyState>
        </Card>
        <Card v-else as="div" class="overflow-hidden">
          <RankingTable :ranking="data.ranking" :rows="rows" :context="context" :viewer-id="null" />
        </Card>
      </template>
    </QueryState>
  </div>
</template>
