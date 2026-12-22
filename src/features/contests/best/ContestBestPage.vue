<script setup lang="ts">
import Tabs from '@/components/ui/Tabs.vue';
import type { TabItem } from '@/components/ui/Tabs.vue';
import AppButton from '@/components/ui/AppButton.vue';
import { Info, TriangleAlert } from 'lucide-vue-next';
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRoute } from 'vue-router';
import { ApiError } from '@/api/client';
import EmptyState from '@/components/EmptyState.vue';
import Card from '@/components/ui/Card.vue';
import NumberedPager from '@/components/NumberedPager.vue';
import QueryState from '@/components/QueryState.vue';
import StatePanel from '@/components/StatePanel.vue';
import SubmissionTable from '@/features/submissions/SubmissionTable.vue';
import SubmissionTableSkeleton from '@/features/submissions/SubmissionTableSkeleton.vue';
import { SUBMISSION_PAGE_SIZE } from '@/features/submissions/list/submission-scope';
import { useContestBestSubmissionsQuery } from '@/features/submissions/submissions.queries';
import { formatDate } from '@/lib/format-date';
import { pageFromQuery } from '@/lib/paging';
import { usePageTitle } from '@/router/page-title';
import { useLocaleStore } from '@/stores/locale.store';
import { useSessionStore } from '@/stores/session.store';
import ContestNotFound from '../ContestNotFound.vue';
import ContestCompactHeader from '../ContestCompactHeader.vue';
import { useContestQuery } from '../contests.queries';

/** `/contests/:key/problems/:code/best`: the best submission of each user on one contest problem, A-E chips to switch problem. */
const route = useRoute();
const { t } = useI18n();
const locale = useLocaleStore();
const session = useSessionStore();
const key = computed(() => String(route.params.key));
const code = computed(() => String(route.params.code));
const page = computed(() => pageFromQuery(route.query.page));
const { data: contest, error: contestError, refetch: refetchContest } = useContestQuery(key);
const { data: list, isPending, error, refetch } = useContestBestSubmissionsQuery(key, code, page);
const problems = computed(() => contest.value?.problems ?? []);
const current = computed(() => problems.value.find((problem) => problem.code === code.value));
const heading = computed(() =>
  t('contests.best.title', {
    problem: current.value ? `${current.value.label}. ${current.value.name}` : code.value,
  }),
);
usePageTitle(() => (contest.value ? `${heading.value} · ${contest.value.name}` : null));
/**
 * The rows score in the contest's points: the score is the row's contest points over the contest problem's maximum.
 * A row with no contest points (the problem left the contest) keeps the problem's own scale.
 */
const rows = computed(() =>
  (list.value?.items ?? []).map((row) =>
    row.problem && current.value && row.contest?.points != null
      ? {
          ...row,
          points: row.contest.points,
          problem: { ...row.problem, points: current.value.points },
        }
      : row,
  ),
);
const rankStart = computed(() => ((list.value?.meta.page ?? 1) - 1) * SUBMISSION_PAGE_SIZE + 1);
const frozenAt = computed(() => contest.value?.viewer.boardFrozenAt ?? null);
const statusOf = (failure: unknown) => (failure instanceof ApiError ? failure.status : null);
const isMissing = computed(
  () => statusOf(contestError.value) === 404 || statusOf(error.value) === 404,
);
/** The problem letters: one tab each, the open problem lit by the route's code. */
const problemTabs = computed<TabItem[]>(() =>
  problems.value.map((problem) => ({
    key: problem.code,
    label: problem.label,
    isCurrent: problem.code === code.value,
    to: { name: 'contest-problem-best', params: { key: key.value, code: problem.code } },
  })),
);
const isRefused = computed(() => statusOf(error.value) === 403);
</script>

<template>
  <div class="page-column">
    <ContestNotFound v-if="statusOf(contestError) === 404" />
    <StatePanel
      v-else-if="contestError && !contest"
      kind="error"
      :title="$t('contests.best.loadFailed')"
      ><AppButton @click="refetchContest()">
        {{ $t('common.retry') }}
      </AppButton></StatePanel
    >
    <template v-else>
      <ContestCompactHeader v-if="contest" :contest="contest" :title="heading" current="contest" />
      <Tabs
        v-if="problems.length"
        :items="problemTabs"
        :label="$t('contests.best.problems')"
        overflow="scroll"
      />
      <StatePanel
        v-if="isRefused"
        kind="forbidden"
        :title="$t('contests.best.forbiddenTitle')"
        :body="$t('contests.best.forbiddenBody')"
      />
      <StatePanel v-else-if="isMissing" kind="notFound" :title="$t('contests.best.missingTitle')" />
      <QueryState v-else :loading="isPending" :error="error" @retry="refetch()">
        <template #skeleton><SubmissionTableSkeleton :show-problem="false" /></template>
        <Card as="div" class="overflow-hidden">
          <p
            v-if="frozenAt"
            data-testid="best-frozen"
            class="flex items-center gap-2.5 bg-tag-4-bg px-5 py-3 text-meta font-semibold text-tag-4"
          >
            <TriangleAlert class="size-4 shrink-0" aria-hidden="true" />{{
              $t('contests.best.frozen', { time: formatDate(frozenAt, 'datetime', locale.locale) })
            }}
          </p>
          <EmptyState v-if="!list?.items.length">{{ $t('submissions.best.empty') }}</EmptyState>
          <template v-else>
            <SubmissionTable
              :submissions="rows"
              :show-problem="false"
              :rank-start="rankStart"
              :own-username="session.user?.username"
            />
            <NumberedPager :meta="list.meta" :label="$t('submissions.best.pager')" />
          </template>
          <p
            class="flex items-center gap-2.5 border-t border-border px-5 py-2.5 text-caption text-muted-foreground"
          >
            <Info class="size-4 shrink-0" aria-hidden="true" />{{ $t('contests.best.rule') }}
          </p>
        </Card>
      </QueryState>
    </template>
  </div>
</template>
