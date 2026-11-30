<script setup lang="ts">
import PageHeader from '@/components/ui/PageHeader.vue';
import SplitLayout from '@/components/ui/SplitLayout.vue';
import NewProblemsCard from '@/features/community/NewProblemsCard.vue';
import RecentCommentsCard from '@/features/community/RecentCommentsCard.vue';
import TopContributorsCard from '@/features/community/TopContributorsCard.vue';
import { useSessionStore } from '@/stores/session.store';
import AnonymousHero from './AnonymousHero.vue';
import NewPostsCard from './NewPostsCard.vue';
import RatingHeroCard from './RatingHeroCard.vue';
import RecentSubmissionsList from './RecentSubmissionsList.vue';
import RunningContestsCard from './RunningContestsCard.vue';
import TopPerformersCard from './TopPerformersCard.vue';

/**
 * A dashboard: the greeting and one strip of figures (or the sign-up pitch), then the feeds in the main column (what is live,
 * your recent submissions, new posts) beside the short lists. Visitors and signed-in users share every card below the top
 * block. On a phone the feeds come first and the lists last (`asideFirstBelowLg` is off). The page's h1 is the screen-reader-only
 * title of the header: the first visible band is the greeting.
 */
const session = useSessionStore();
</script>

<template>
  <div class="page-column">
    <PageHeader v-if="session.user" :title="$t('nav.home')" class="sr-only" />
    <RatingHeroCard v-if="session.user" :username="session.user.username" />
    <AnonymousHero v-else />
    <SplitLayout :aside-first-below-lg="false">
      <RunningContestsCard />
      <RecentSubmissionsList v-if="session.user" :username="session.user.username" />
      <NewPostsCard />
      <template #aside>
        <TopPerformersCard />
        <TopContributorsCard :limit="3" />
        <!-- At most 5 rows per side list, so the side column does not outgrow the main one. -->
        <NewProblemsCard :limit="5" variant="home" />
        <RecentCommentsCard :limit="4" />
      </template>
    </SplitLayout>
  </div>
</template>
