<script setup lang="ts">
import PageHeader from '@/components/ui/PageHeader.vue';
import { LocateFixed } from 'lucide-vue-next';
import { computed, nextTick, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRoute, useRouter } from 'vue-router';
import ToneCountdown from './ToneCountdown.vue';
import EmptyState from '@/components/EmptyState.vue';
import AppButton from '@/components/ui/AppButton.vue';
import Card from '@/components/ui/Card.vue';
import Notice from '@/components/ui/Notice.vue';
import SegmentedControl from '@/components/ui/SegmentedControl.vue';
import FilterBar from '@/components/ui/FilterBar.vue';
import QueryState from '@/components/QueryState.vue';
import SkeletonBlock from '@/components/SkeletonBlock.vue';
import { rankingSummary } from './ranking-summary';
import { ownEndTime } from '@/lib/contest-time';
import { isPenaltyFormat, showsCellTime, showsCumtime } from '@/lib/ranking-cells';
import type { RankingContext } from '@/lib/ranking-cells';
import { useNow } from '@/lib/use-now';
import { useLocaleStore } from '@/stores/locale.store';
import { useSessionStore } from '@/stores/session.store';
import ContestTabs from './ContestTabs.vue';
import { ownSubmissionsOnly } from './own-submissions';
import { podiumRows } from './podium-rows';
import RankingSkeleton from './RankingSkeleton.vue';
import RankingFreezeNotice from './RankingFreezeNotice.vue';
import RankingPodium from './RankingPodium.vue';
import RankingTable from './RankingTable.vue';
import { useContestQuery, useCurrentParticipationQuery, useRankingQuery } from './contests.queries';
import VirtualOverlay from './replay/VirtualOverlay.vue';
import { virtualRunOf } from './replay/virtual-run';

const { t } = useI18n();
const route = useRoute();
const router = useRouter();
const session = useSessionStore();
const key = computed(() => String(route.params.key));
const {
  data: contest,
  isPending: contestPending,
  error: contestError,
  refetch: refetchContest,
} = useContestQuery(key);
const now = useNow();
const isSignedIn = computed(() => session.user !== null);
/** Only an ended contest can have a virtual run to compare with, so a running contest never asks. */
const needsCurrent = computed(
  () =>
    isSignedIn.value && (contest.value?.phase === 'ended' || contest.value?.phase === 'running'),
);
const { data: current } = useCurrentParticipationQuery(needsCurrent);
/** The viewer's running virtual run of this ended contest: the only case the real-board comparison exists. */
const virtualRun = computed(() =>
  contest.value?.phase === 'ended' ? virtualRunOf(current.value, key.value, now.value) : null,
);
/** The viewer's live participation here: its window can close before the contest does (a timed contest). */
const liveRun = computed(() =>
  current.value?.contest.key === key.value && current.value.participation.virtual === 0
    ? current.value.participation
    : null,
);
/** A live virtual run opens the board with its virtual row; `?virtual=0` keeps the official board. */
const withVirtual = computed(() => {
  const asked = route.query.virtual;
  return asked === '1' || (asked !== '0' && virtualRun.value !== null);
});
const isComparing = computed(() => route.query.compare === '1' && virtualRun.value !== null);
/** Also true once a contest that was still upcoming when loaded has started, so polling begins without a reload. */
const running = computed(
  () =>
    contest.value?.phase === 'running' ||
    (contest.value?.phase === 'upcoming' && now.value >= Date.parse(contest.value.startTime)),
);
const {
  data: ranking,
  isPending: rankingPending,
  error: rankingError,
  isRefetchError: rankingRefreshFailed,
  isPlaceholderData: rankingStale,
  refetch: refetchRanking,
} = useRankingQuery(
  key,
  withVirtual,
  // The virtual row moves while the run lasts, so its board is re-read like a running one.
  computed(() => running.value || (withVirtual.value && virtualRun.value !== null)),
);

/** The backend says the full board is closed to this viewer: it answers 403 or shows only their row. */
const isBoardHidden = computed(
  () => contest.value !== undefined && !contest.value.viewer.canSeeFullScoreboard,
);
/** When the board opens depends on the setting: never (H), after the viewer's own run (P), else after the contest. */
const HIDDEN_BODY_KEYS = {
  H: 'ranking.hiddenBody.always',
  P: 'ranking.hiddenBody.afterParticipation',
} as const;
const hiddenBodyKey = computed(() => {
  const visibility = contest.value?.scoreboardVisibility;
  return visibility === 'H' || visibility === 'P'
    ? HIDDEN_BODY_KEYS[visibility]
    : 'ranking.hiddenBody.afterContest';
});

const search = ref('');
const listTo = { name: 'contests' };
const crumbs = computed(() => [
  { label: t('contests.title'), to: listTo },
  { label: contest.value?.name ?? '' },
]);
const back = computed(() => ({ to: listTo, label: t('contests.title') }));
const locale = useLocaleStore();
/** How this contest prints cells and scores; the podium and the table share it. */
const rankingContext = computed<RankingContext>(() => ({
  formatName: contest.value?.formatName ?? 'default',
  pointsPrecision: contest.value?.pointsPrecision ?? 0,
  locale: locale.locale,
  showsTime: contest.value
    ? showsCellTime(contest.value.formatName, contest.value.formatConfig)
    : false,
}));
const rows = computed(() => {
  const needle = search.value.trim().toLocaleLowerCase();
  const all = ranking.value?.rows ?? [];
  return needle ? all.filter((row) => row.user.username.toLocaleLowerCase().includes(needle)) : all;
});
const PODIUM_SKELETON_CELLS = 3;
/** The board's own problem list once it is known (a cached board), else the contest's: the skeleton has the table's column count. */
const problemCount = computed(
  () => ranking.value?.problems.length ?? contest.value?.problems?.length ?? 0,
);
/** The format is known before the board is, so the skeleton can have the penalty column the table will have. */
const skeletonHasTimeColumn = computed(
  () =>
    contest.value !== undefined &&
    isPenaltyFormat(contest.value.formatName) &&
    showsCumtime(contest.value.formatName),
);
const podium = computed(() => podiumRows(ranking.value?.rows ?? []));
/** The podium comes after the end (while the contest runs the board is the story) and once someone has points. */
const hasPodium = computed(
  () => contest.value?.phase === 'ended' && podium.value.some((row) => row.score > 0),
);
const summary = computed(() =>
  contest.value
    ? rankingSummary(
        contest.value.formatName,
        ranking.value?.problems.length ?? contest.value.problems?.length ?? 0,
        contest.value.userCount,
      )
    : '',
);
type ViewMode = 'official' | 'virtual' | 'compare';
const viewModes = computed(() => [
  { value: 'official' as const, label: t('ranking.official') },
  { value: 'virtual' as const, label: t('ranking.withVirtual') },
  ...(virtualRun.value ? [{ value: 'compare' as const, label: t('replay.overlay.toggle') }] : []),
]);
const viewMode = computed<ViewMode>(() => {
  if (isComparing.value) return 'compare';
  return withVirtual.value ? 'virtual' : 'official';
});
/** The official board is written out (`virtual=0`) only while a virtual run would otherwise open the virtual one. */
const setViewMode = (mode: ViewMode) => {
  const official = virtualRun.value ? '0' : undefined;
  void router.replace({
    query: {
      ...route.query,
      virtual: mode === 'official' ? official : '1',
      compare: mode === 'compare' ? '1' : undefined,
    },
  });
};
/** The viewer's row on this board: the running virtual run's while it lasts, else the live one. */
const myRow = computed(() => {
  const viewerId = session.user?.id;
  const own = (ranking.value?.rows ?? []).filter((row) => row.user.id === viewerId);
  const run = virtualRun.value;
  const virtualRow = run && own.find((row) => row.participationId === run.id);
  return virtualRow || own.find((row) => row.virtual === 0) || own[0] || null;
});
const table = ref<{ focusRow(participationId: string): boolean } | null>(null);
/** A search that hides the row is cleared first, so the jump always lands. */
async function goToMyRow() {
  const row = myRow.value;
  if (!row) return;
  if (!rows.value.includes(row)) {
    search.value = '';
    await nextTick();
  }
  table.value?.focusRow(row.participationId);
}
</script>

<template>
  <div class="page-column">
    <QueryState :loading="contestPending" :error="contestError" @retry="refetchContest()">
      <template #skeleton>
        <div data-skeleton-region="title">
          <div class="page-title">
            <SkeletonBlock text class="w-80 max-w-full" />
          </div>
          <p class="mt-1 text-meta text-muted-foreground"><SkeletonBlock text class="w-56" /></p>
        </div>
        <SkeletonBlock data-skeleton-region="nav" pill class="h-11 w-96 max-w-full" />
        <div data-skeleton-region="controls" class="flex flex-wrap items-center gap-2">
          <SkeletonBlock pill class="h-(--qh-control) w-56 flex-1" />
          <SkeletonBlock pill class="h-(--qh-control) w-48" />
        </div>
      </template>
      <template v-if="contest">
        <PageHeader :title="contest.name" :crumbs="crumbs" :back="back">
          <template #meta>{{ summary }}</template>
          <template v-if="myRow && !isComparing" #actions>
            <AppButton tone="primary" data-testid="my-row" @click="goToMyRow">
              <template #icon><LocateFixed class="size-4" aria-hidden="true" /></template>
              {{
                myRow.rank === null || myRow.isDisqualified
                  ? $t('replay.player.myRow')
                  : $t('ranking.myRow', { rank: myRow.rank })
              }}
            </AppButton>
          </template>
          <template #tabs>
            <ContestTabs :contest-key="key" :phase="contest.phase" in-header />
          </template>
        </PageHeader>
        <!-- One status line: the clock and what the board hides or freezes. Without any of them the line takes no room. -->
        <div
          data-testid="ranking-status"
          class="hidden flex-wrap items-center gap-x-5 gap-y-2 has-[*]:flex"
        >
          <p v-if="running" class="inline-flex items-center gap-2 text-sm">
            <span aria-hidden="true" class="size-2 rounded-full bg-positive" />
            <span class="text-muted-foreground">{{ $t('contests.detail.timeLeft') }}</span>
            <ToneCountdown
              :key="ownEndTime(contest.endTime, liveRun)"
              :until="ownEndTime(contest.endTime, liveRun)"
              class="font-mono font-semibold tabular-nums"
              @elapsed="refetchContest()"
            />
          </p>
          <RankingFreezeNotice :contest="contest" :is-board-frozen="ranking?.frozen ?? false" />
          <Notice v-if="isBoardHidden" inline role="status" data-testid="ranking-hidden">
            <strong class="font-semibold">{{ $t('ranking.hiddenTitle') }}.</strong>
            {{ $t(hiddenBodyKey) }}
          </Notice>
        </div>
        <FilterBar v-model:search="search" :search-label="$t('ranking.searchLabel')">
          <template #view>
            <SegmentedControl
              :label="$t('ranking.viewMode')"
              :options="viewModes"
              :model-value="viewMode"
              class="whitespace-nowrap"
              @update:model-value="setViewMode"
            />
          </template>
        </FilterBar>
      </template>
    </QueryState>
    <QueryState
      v-if="contest && !isComparing"
      :loading="rankingPending"
      :error="ranking || isBoardHidden ? null : rankingError"
      @retry="refetchRanking()"
    >
      <template #skeleton>
        <div class="flex flex-col gap-5">
          <Card
            v-if="contest.phase === 'ended'"
            as="div"
            data-skeleton-region="podium"
            class="grid divide-y divide-border overflow-hidden lg:grid-cols-3 lg:divide-x lg:divide-y-0"
          >
            <div
              v-for="place in PODIUM_SKELETON_CELLS"
              :key="place"
              data-skeleton-region="podium-cell"
              class="flex min-h-11.5 items-center gap-3 px-4 py-2 lg:px-5 lg:py-4"
            >
              <SkeletonBlock round class="size-7 shrink-0" />
              <SkeletonBlock round class="size-6 shrink-0" />
              <SkeletonBlock text class="w-1/2" />
              <SkeletonBlock text class="ml-auto w-10" />
            </div>
          </Card>
          <RankingSkeleton :problem-count="problemCount" :has-time-column="skeletonHasTimeColumn" />
        </div>
      </template>
      <Card v-if="!ranking?.rows.length && !isBoardHidden" as="div">
        <EmptyState>{{ $t('ranking.empty') }}</EmptyState>
      </Card>
      <div v-else-if="ranking" :aria-busy="rankingStale" class="flex flex-col gap-5">
        <Notice v-if="rankingRefreshFailed" tone="warning" bit="sweat" role="status">
          {{ $t('ranking.refreshFailed') }}
        </Notice>
        <RankingPodium
          v-if="hasPodium"
          :rows="podium"
          :problems="ranking.problems"
          :context="rankingContext"
          :class="{ 'opacity-60': rankingStale }"
        />
        <Card
          id="ranking-board"
          as="div"
          tabindex="-1"
          class="scroll-mt-4 overflow-hidden"
          :class="{ 'opacity-60': rankingStale }"
        >
          <RankingTable
            ref="table"
            :ranking="ranking"
            :rows="rows"
            :context="rankingContext"
            :viewer-id="session.user?.id ?? null"
            :contest-key="key"
            :own-submissions-only="contest ? ownSubmissionsOnly(contest, now) : true"
          />
        </Card>
      </div>
    </QueryState>
    <VirtualOverlay
      v-else-if="contest && virtualRun"
      :contest="contest"
      :participation="virtualRun"
    />
  </div>
</template>
