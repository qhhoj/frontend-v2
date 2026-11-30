<script setup lang="ts">
import Chip from '@/components/ui/Chip.vue';
import { computed } from 'vue';
import QueryState from '@/components/QueryState.vue';
import Card from '@/components/ui/Card.vue';
import SkeletonBlock from '@/components/SkeletonBlock.vue';
import SeeAllLink from '@/components/ui/SeeAllLink.vue';
import StatePanel from '@/components/StatePanel.vue';
import UserName from '@/components/UserName.vue';
import { usePostsQuery } from '@/features/blog/blog.queries';
import { summaryExcerpt } from '@/features/blog/post-summary';
import { formatNumber } from '@/lib/format';
import { formatDate } from '@/lib/format-date';
import { useLocaleStore } from '@/stores/locale.store';

const POST_COUNT = 3;
const locale = useLocaleStore();
const { data, isPending, error, refetch } = usePostsQuery('global', 1);
const posts = computed(() => (data.value?.items ?? []).slice(0, POST_COUNT));
</script>

<template>
  <Card data-testid="new-posts" padding="lg" :title="$t('home.anon.newPosts')">
    <template #actions>
      <SeeAllLink :to="{ name: 'blog' }">{{ $t('home.anon.allPosts') }}</SeeAllLink>
    </template>
    <QueryState :loading="isPending" :error="error" @retry="refetch()">
      <template #skeleton>
        <div class="flex flex-col gap-3">
          <div v-for="row in 3" :key="row" class="flex flex-col gap-1.5">
            <SkeletonBlock pill class="h-4 w-3/4" />
            <SkeletonBlock pill class="h-3 w-1/2" />
          </div>
        </div>
      </template>
      <StatePanel v-if="!posts.length" kind="communityEmpty" :title="$t('blog.empty')" />
      <ul v-else class="flex flex-col gap-4">
        <li v-for="post in posts" :key="post.id" class="flex flex-col gap-1">
          <div class="flex flex-wrap items-center gap-2">
            <Chip class="font-mono tabular-nums">{{
              $t('home.anon.score', { score: formatNumber(post.score, locale.locale) })
            }}</Chip>
            <Chip v-if="post.sticky" tone="accent">{{ $t('blog.pinned') }}</Chip>
          </div>
          <RouterLink
            :to="{ name: 'post', params: { id: post.id } }"
            class="font-semibold hover:underline touch:-my-3.5 touch:py-3.5"
            >{{ post.title }}</RouterLink
          >
          <p class="line-clamp-2 text-sm text-muted-foreground">
            {{ summaryExcerpt(post.summaryHtml) }}
          </p>
          <p class="text-caption leading-4 text-muted-foreground">
            <template v-if="post.authors.length">
              <template v-for="(author, index) in post.authors" :key="author.id"
                ><template v-if="index">, </template
                ><UserName :username="author.username" :rating="author.rating" /></template
              >{{ ' · ' }}
            </template>
            {{ formatDate(post.publishOn, 'short', locale.locale) }} ·
            {{ $t('blog.comments', { count: formatNumber(post.commentCount, locale.locale) }) }}
          </p>
        </li>
      </ul>
    </QueryState>
  </Card>
</template>
