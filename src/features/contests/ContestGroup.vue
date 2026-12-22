<script setup lang="ts">
import { useQueryClient } from '@tanstack/vue-query';
import { computed, watch } from 'vue';
import type { ContestPhase } from '@/api/types/contests';
import Card from '@/components/ui/Card.vue';
import PageSection from '@/components/ui/PageSection.vue';
import SeeAllLink from '@/components/ui/SeeAllLink.vue';
import QueryState from '@/components/QueryState.vue';
import SubmissionPager from '@/features/submissions/SubmissionPager.vue';
import { phaseAt } from '@/lib/contest-time';
import { formatNumber } from '@/lib/format';
import { useNow } from '@/lib/use-now';
import { useLocaleStore } from '@/stores/locale.store';
import { useI18n } from 'vue-i18n';
import { useContestListQuery } from './contests.queries';
import ContestListEmpty from './ContestListEmpty.vue';
import ContestListSkeletons from './ContestListSkeletons.vue';
import EndedContestTable from './EndedContestTable.vue';
import RunningContestCard from './RunningContestCard.vue';
import UpcomingContestRow from './UpcomingContestRow.vue';
import { PHASE_PAGE_SIZE, groupQuery, toContestListLocation } from './use-contest-list-filters';
import type { ContestListFilters, ContestListRoute } from './use-contest-list-filters';
import { usePhaseCatchUp } from './use-phase-catch-up';

const props = defineProps<{
  phase: ContestPhase;
  filters: ContestListFilters;
  /** The filtering tag's display name, for the empty text. */
  tagName?: string | null;
  /** Only this organization's contests (its id); unset on the public list. */
  organizationId?: string;
  /** The page the list lives on, for the links back into it. */
  listRoute?: ContestListRoute;
}>();
const listPage = computed<ContestListRoute>(() => props.listRoute ?? { name: 'contests' });
const emit = defineEmits<{ page: [page: number] }>();
const locale = useLocaleStore();
const { t } = useI18n();
const queryClient = useQueryClient();
const query = computed(() => groupQuery(props.filters, props.phase, props.organizationId));
const { data: list, isPending, error, refetch } = useContestListQuery(query);
const contests = computed(() => list.value?.items ?? []);
const total = computed(() => list.value?.meta.total ?? 0);
const isSingleGroup = computed(() => props.filters.phase === props.phase);
const isFiltered = computed(() =>
  Boolean(props.filters.search.trim() || props.filters.isRatedOnly || props.filters.tag),
);
/** To the second: a card never sits at 00:00:00, and a contest leaves "upcoming" the moment it starts. */
const now = useNow();
/** Running and upcoming contests leave the group by the clock, before the server answers. */
const shownContests = computed(() =>
  props.phase === 'ended'
    ? contests.value
    : contests.value.filter((contest) => phaseAt(contest, now.value) === props.phase),
);
/** One running contest spans the column; two columns only from two on. */
const isSoleRunning = computed(() => shownContests.value.length === 1);
const leftCount = computed(() => contests.value.length - shownContests.value.length);
/** Every group is read again: the contest that left this one belongs in the next. */
const rereadGroups = usePhaseCatchUp(
  () => leftCount.value > 0,
  () => queryClient.invalidateQueries({ queryKey: ['contests', 'list'] }),
);
watch(leftCount, (count) => {
  if (count > 0) rereadGroups();
});
/** The overview shows "5 of 31" when the group lists fewer than it holds. */
const countText = computed(() =>
  !isSingleGroup.value && total.value > contests.value.length
    ? t('contests.list.shownOf', {
        shown: contests.value.length,
        total: formatNumber(total.value, locale.locale),
      })
    : formatNumber(total.value, locale.locale),
);
/** Each overview group says "Xem tất cả" (its own page of the list); the single group offers the way back. */
const linkText = computed(() =>
  isSingleGroup.value ? t('contests.list.allGroups') : t('common.viewAll'),
);
/** An empty overview group shows no count and no link: there is nothing to see. */
const hasItems = computed(() => isSingleGroup.value || total.value > 0);
/** "Only this group" from the overview, "all groups" back from it; the search and rated filter stay. */
const toggleTarget = computed(() => ({
  ...listPage.value,
  query: toContestListLocation({
    ...props.filters,
    phase: isSingleGroup.value ? null : props.phase,
    page: 1,
  }),
}));
/** A page past the last one comes back empty: say so, rather than that the phase has no contests. */
const isPastLastPage = computed(
  () => isSingleGroup.value && props.filters.page > 1 && contests.value.length === 0,
);
const firstPageTarget = computed(() => ({
  ...listPage.value,
  query: toContestListLocation({ ...props.filters, page: 1 }),
}));
const clearTagTarget = computed(() => ({
  ...listPage.value,
  query: toContestListLocation({ ...props.filters, tag: null, page: 1 }),
}));
</script>

<template>
  <PageSection :title="$t(`contests.phase.${phase}`)" :count="hasItems ? countText : undefined">
    <template v-if="hasItems" #actions>
      <SeeAllLink :to="toggleTarget"
        >{{ linkText
        }}<span class="sr-only">: {{ $t(`contests.phase.${phase}`) }}</span></SeeAllLink
      >
    </template>
    <QueryState :loading="isPending" :error="error" @retry="refetch()">
      <template #skeleton><ContestListSkeletons :kind="phase" /></template>
      <ContestListEmpty
        v-if="!shownContests.length"
        :phase="phase"
        :is-filtered="isFiltered"
        :is-past-last-page="isPastLastPage"
        :first-page-target="firstPageTarget"
        :list-route="listPage"
        :tag-name="filters.tag ? (tagName ?? filters.tag) : null"
        :clear-tag-target="clearTagTarget"
      />
      <div
        v-else-if="phase === 'running'"
        :class="['grid gap-4', !isSoleRunning && 'lg:grid-cols-2']"
      >
        <RunningContestCard
          v-for="contest in shownContests"
          :key="contest.key"
          :contest="contest"
          :wide="isSoleRunning"
          :with-edit="Boolean(organizationId)"
        />
      </div>
      <Card v-else-if="phase === 'upcoming'" as="div" class="overflow-hidden">
        <ul class="m-0 list-none p-0">
          <UpcomingContestRow
            v-for="contest in shownContests"
            :key="contest.key"
            :contest="contest"
            :with-edit="Boolean(organizationId)"
          />
        </ul>
      </Card>
      <EndedContestTable
        v-else
        :contests="shownContests"
        :is-organization-scoped="Boolean(organizationId)"
      />
      <SubmissionPager
        v-if="isSingleGroup"
        :page="filters.page"
        :page-size="PHASE_PAGE_SIZE"
        :total="list?.meta.total"
        :item-count="contests.length"
        @update:page="(page) => emit('page', page)"
      />
    </QueryState>
  </PageSection>
</template>
