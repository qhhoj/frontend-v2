<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { ApiError } from '@/api/client';
import { loadErrorOf } from '@/api/load-error';
import QueryState from '@/components/QueryState.vue';
import StatePanel from '@/components/StatePanel.vue';
import AppButton from '@/components/ui/AppButton.vue';
import CommentsSection from '@/features/comments/CommentsSection.vue';
import { usePageTitle } from '@/router/page-title';
import AuthorCard from './AuthorCard.vue';
import MorePostsCard from './MorePostsCard.vue';
import PostArticle from './PostArticle.vue';
import PostArticleSkeleton from './PostArticleSkeleton.vue';
import { usePostQuery } from './blog.queries';

const route = useRoute();
const id = computed(() => String(route.params.id));
const { data: post, isPending, error, refetch } = usePostQuery(id);
const isNotFound = computed(() => {
  const failure = loadErrorOf({ data: post, error });
  return failure instanceof ApiError && failure.status === 404;
});
const author = computed(() => post.value?.authors[0] ?? null);
/** The byline names a single author; the author card is for a post written by several. */
const showsAuthorCard = computed(() => (post.value?.authors.length ?? 0) > 1);
usePageTitle(() => post.value?.title);
</script>

<template>
  <div class="page-column [--page-width:var(--qh-page-reading)]">
    <StatePanel
      v-if="isNotFound"
      kind="notFound"
      is-page-heading
      :title="$t('blogPost.notFoundTitle')"
      :body="$t('blogPost.notFoundBody')"
    >
      <AppButton :to="{ name: 'blog' }">{{ $t('blogPost.backToBlog') }}</AppButton>
    </StatePanel>
    <QueryState v-else :loading="isPending" :error="error" @retry="refetch()">
      <template #skeleton><PostArticleSkeleton /></template>
      <div v-if="post" class="flex min-w-0 flex-col gap-6">
        <PostArticle :post="post" />
        <CommentsSection :key="post.id" type="blog" :page-key="post.id" />
        <!-- A reading page has no rail: the author's other posts come after the comments. -->
        <template v-if="author">
          <AuthorCard v-if="showsAuthorCard" :username="author.username" />
          <MorePostsCard :username="author.username" :exclude-id="post.id" />
        </template>
      </div>
    </QueryState>
  </div>
</template>
