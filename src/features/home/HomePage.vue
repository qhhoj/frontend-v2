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
 * The h1 of a signed-in user's page is for screen readers only, because the greeting is the first
 * visible band. A phone shows the feeds before the side lists.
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
