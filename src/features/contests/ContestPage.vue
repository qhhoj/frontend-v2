<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { ApiError } from '@/api/client';
import QueryState from '@/components/QueryState.vue';
import SplitLayout from '@/components/ui/SplitLayout.vue';
import CommentsSection from '@/features/comments/CommentsSection.vue';
import ShortLinkButton from '@/features/short-links/ShortLinkButton.vue';
import { shortLinkPath } from '@/features/short-links/short-link-path';
import { usePageTitle } from '@/router/page-title';
import ContestActions from './ContestActions.vue';
import { useCurrentContest } from './bar/use-current-contest';
import ContestAnnouncementsRail from './ContestAnnouncementsRail.vue';
import ContestDetailSkeleton from './ContestDetailSkeleton.vue';
import ContestHeaderCard from './ContestHeaderCard.vue';
import ContestIntroCard from './ContestIntroCard.vue';
import ContestJoinRulesCard from './ContestJoinRulesCard.vue';
import ContestNotFound from './ContestNotFound.vue';
import ContestProblemsTable from './ContestProblemsTable.vue';
import ContestRulesCard from './ContestRulesCard.vue';
import { acceptanceOf } from './join-rules';
import { useContestQuery } from './contests.queries';
import { lagsClock, usePhaseCatchUp } from './use-phase-catch-up';

const route = useRoute();
const key = computed(() => String(route.params.key));
const { data: contest, isPending, error, refetch } = useContestQuery(key);
usePageTitle(() => contest.value?.name);
const { current } = useCurrentContest();
/** The viewer's running participation in this contest (live, virtual or spectating), or null. */
const run = computed(() =>
  current.value?.contest.key === key.value ? current.value.participation : null,
);
/**
 * While the contest runs, or the viewer's virtual run of it does, the page keeps to the contest: no comments,
 * where solutions could be discussed, and the announcements first.
 */
const isUnderway = computed(
  () => contest.value?.phase === 'running' || (run.value?.virtual ?? 0) > 0,
);
/** A contest that does not exist (or is hidden) is a dead end, not a failure to retry: the crying Bit says so. */
const isMissing = computed(() => error.value instanceof ApiError && error.value.status === 404);

const onCountdownElapsed = usePhaseCatchUp(
  () => lagsClock(contest.value),
  () => refetch(),
);
</script>

<template>
  <div class="page-column">
    <ContestNotFound v-if="isMissing" />
    <QueryState v-else :loading="isPending" :error="error" @retry="refetch()">
      <template #skeleton><ContestDetailSkeleton /></template>
      <template v-if="contest">
        <ContestHeaderCard :contest="contest" :run="run" @elapsed="onCountdownElapsed">
          <template #actions>
            <ContestActions :contest="contest" :current="current" />
            <ShortLinkButton compact :path="shortLinkPath({ kind: 'contest', key: contest.key })" />
          </template>
        </ContestHeaderCard>
        <SplitLayout :aside-label="$t('contests.detail.aside')" :aside-first-below-lg="false">
          <ContestProblemsTable :contest="contest" />
          <ContestIntroCard :contest="contest" />
          <CommentsSection v-if="!isUnderway" type="contest" :page-key="contest.key" />
          <template #aside>
            <ContestAnnouncementsRail v-if="isUnderway" :contest="contest" />
            <ContestJoinRulesCard
              :contest="contest"
              :acceptance="acceptanceOf(contest.viewer.liveParticipation)"
            />
            <ContestRulesCard :contest="contest" />
            <ContestAnnouncementsRail v-if="!isUnderway" :contest="contest" />
          </template>
        </SplitLayout>
      </template>
    </QueryState>
  </div>
</template>
