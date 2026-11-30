<script setup lang="ts">
import PageHeader from '@/components/ui/PageHeader.vue';
import { FilePen, Pencil, Rss } from 'lucide-vue-next';
import { computed, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import NumberedPager from '@/components/NumberedPager.vue';
import QueryState from '@/components/QueryState.vue';
import StatePanel from '@/components/StatePanel.vue';
import type { PostFeed } from '@/api/types/blog';
import NewProblemsCard from '@/features/community/NewProblemsCard.vue';
import RecentCommentsCard from '@/features/community/RecentCommentsCard.vue';
import TopContributorsCard from '@/features/community/TopContributorsCard.vue';
import AppButton from '@/components/ui/AppButton.vue';
import Card from '@/components/ui/Card.vue';
import Chip from '@/components/ui/Chip.vue';
import IconButton from '@/components/ui/IconButton.vue';
import SegmentedControl from '@/components/ui/SegmentedControl.vue';
import type { SegmentOption } from '@/components/ui/SegmentedControl.vue';
import SplitLayout from '@/components/ui/SplitLayout.vue';
import { useSessionStore } from '@/stores/session.store';
import PostRow from './PostRow.vue';
import PostRowSkeleton from './PostRowSkeleton.vue';
import { useMyDraftsQuery, usePostsQuery } from './blog.queries';
import { useBlogRoute } from './use-blog-route';

const { feed, page } = useBlogRoute();
const session = useSessionStore();
const { t } = useI18n();
const { data, isPending, error, refetch } = usePostsQuery(feed, page);
const items = computed(() => data.value?.items ?? []);
/** Pinned posts lead the list, marked by their chip. */
const posts = computed(() => [
  ...items.value.filter((post) => post.sticky),
  ...items.value.filter((post) => !post.sticky),
]);
const meta = computed(() => data.value?.meta);
/** The signed-in viewer's unpublished posts: a link to them while there are any. */
const drafts = useMyDraftsQuery(1);
const draftCount = computed(() => (session.user ? (drafts.data.value?.meta.total ?? 0) : 0));
const FEEDS: PostFeed[] = ['global', 'all'];
const feedOptions = computed<SegmentOption[]>(() =>
  FEEDS.map((key) => ({
    value: key,
    label: t(`blog.feeds.${key}`),
    to: { name: 'blog', query: key === 'global' ? {} : { feed: key } },
  })),
);

/** Another page or feed is a new list: bring its top (not the rail's) into view, below the shell's header. */
const listTop = ref<HTMLElement | null>(null);
watch([feed, page], () => listTop.value?.scrollIntoView({ block: 'start' }));
</script>

<template>
  <div class="page-column">
    <PageHeader :title="$t('blog.title')" :lead="$t('blog.lead')">
      <template v-if="session.user" #actions>
        <AppButton tone="primary" :to="{ name: 'post-new' }">
          <template #icon><Pencil aria-hidden="true" class="size-4" /></template>
          {{ $t('blog.write') }}
        </AppButton>
      </template>
    </PageHeader>
    <div class="flex flex-wrap items-center justify-between gap-3">
      <SegmentedControl
        :model-value="feed"
        :options="feedOptions"
        :label="$t('blog.feedsLabel')"
        size="sm"
      />
      <div class="flex flex-wrap items-center gap-2">
        <AppButton v-if="draftCount > 0" :to="{ name: 'post-drafts' }" data-testid="my-drafts">
          <template #icon><FilePen aria-hidden="true" class="size-4" /></template>
          {{ $t('blog.myDrafts') }}
          <Chip size="sm">{{ draftCount }}</Chip>
        </AppButton>
        <IconButton href="/api/internal/feeds/blog/rss" :label="$t('blog.rss')">
          <Rss aria-hidden="true" />
        </IconButton>
      </div>
    </div>
    <!-- The feed first on a phone, the rail's cards after it. -->
    <SplitLayout :aside-first-below-lg="false">
      <div ref="listTop" class="scroll-mt-20">
        <Card as="div" data-testid="post-list" class="overflow-hidden">
          <QueryState :loading="isPending" :error="error" @retry="refetch()">
            <template #skeleton>
              <div class="divide-y divide-border">
                <PostRowSkeleton v-for="row in 6" :key="row" />
              </div>
            </template>
            <StatePanel v-if="!items.length" kind="communityEmpty" :title="$t('blog.empty')">
              <AppButton v-if="session.user" tone="primary" :to="{ name: 'post-new' }">
                {{ $t('blog.write') }}
              </AppButton>
            </StatePanel>
            <div v-else class="divide-y divide-border">
              <PostRow v-for="post in posts" :key="post.id" :post="post" />
            </div>
            <NumberedPager v-if="meta" class="p-4" :meta="meta" :label="$t('blog.pager')" />
          </QueryState>
        </Card>
      </div>
      <template #aside>
        <Card as="div" class="divide-y divide-border [&>section]:p-4 sm:[&>section]:p-5">
          <RecentCommentsCard embedded :limit="3" />
          <NewProblemsCard embedded :limit="4" />
          <TopContributorsCard embedded :limit="3" />
        </Card>
      </template>
    </SplitLayout>
  </div>
</template>
