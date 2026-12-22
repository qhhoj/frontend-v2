<script setup lang="ts">
import PageHeader from '@/components/ui/PageHeader.vue';
import { computed } from 'vue';
import AdminEditLink from '@/features/admin/edit-link/AdminEditLink.vue';
import { judgesEditTarget } from '@/features/admin/edit-link/admin-edit-targets';
import QueryState from '@/components/QueryState.vue';
import Card from '@/components/ui/Card.vue';
import SkeletonBlock from '@/components/SkeletonBlock.vue';
import { useSubmissionStatsQuery } from '@/features/submissions/submissions.queries';
import { useSessionStore } from '@/stores/session.store';
import { useNow } from '@/lib/use-now';
import ExternalJudgeStatusCard from '@/features/external-judge/ExternalJudgeStatusCard.vue';
import JudgeCard from './JudgeCard.vue';
import LanguageList from './LanguageList.vue';
import RuntimeTiles from './RuntimeTiles.vue';
import { runtimeTotals } from './runtimes-model';
import { useRuntimesQuery } from './runtimes.queries';

/**
 * Public: is the judging alive, and which compiler version runs each language (one strip of
 * figures, the judges as rows, then an expanding table).
 */
const { data, isPending, error, refetch } = useRuntimesQuery();
const stats = useSubmissionStatsQuery();
const session = useSessionStore();
const now = useNow(60_000);
const totals = computed(() => runtimeTotals(data.value?.judges ?? []));
</script>

<template>
  <div class="page-column">
    <PageHeader :title="$t('runtimes.title')" :lead="$t('runtimes.lead')">
      <template #actions><AdminEditLink :to="judgesEditTarget(session.user)" /></template>
    </PageHeader>
    <QueryState :loading="isPending" :error="error" @retry="refetch()">
      <template #skeleton>
        <SkeletonBlock class="h-24 w-full" />
        <SkeletonBlock class="h-44 w-full" />
        <SkeletonBlock class="h-96 w-full" />
      </template>
      <template v-if="data">
        <RuntimeTiles :totals="totals" :queue-length="stats.data.value?.queueLength ?? null" />
        <Card v-if="data.judges.length" padding="md" :title="$t('runtimes.judges')">
          <ul class="m-0 flex list-none flex-col divide-y divide-border p-0">
            <JudgeCard v-for="judge in data.judges" :key="judge.name" :judge="judge" :now="now" />
          </ul>
        </Card>
        <LanguageList :languages="data.languages" :judges="data.judges" />
      </template>
      <ExternalJudgeStatusCard />
    </QueryState>
  </div>
</template>
