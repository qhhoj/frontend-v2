<script setup lang="ts">
import type { PostListItem } from '@/api/types/blog';
import UserContent from '@/components/UserContent.vue';
import { formatNumber } from '@/lib/format';
import { formatDate } from '@/lib/format-date';
import { useLocaleStore } from '@/stores/locale.store';

/** One post in a user's blog list: its title, a two-line summary, and the date, score and comment count. */
defineProps<{ post: PostListItem }>();
const locale = useLocaleStore();
</script>

<template>
  <article class="flex flex-col gap-1.5 px-2 py-3">
    <h2 class="text-base font-semibold tracking-tight">
      <RouterLink
        :to="{ name: 'post', params: { id: post.id } }"
        class="text-foreground hover:text-primary-text hover:underline"
      >
        {{ post.title }}
      </RouterLink>
    </h2>
    <UserContent :html="post.summaryHtml" class="line-clamp-2 text-sm text-muted-foreground" />
    <p class="text-caption leading-4 text-muted-foreground">
      {{
        $t('profileTabs.postLine', {
          date: formatDate(post.publishOn, 'date', locale.locale),
          score: formatNumber(post.score, locale.locale),
          count: formatNumber(post.commentCount, locale.locale),
        })
      }}
    </p>
  </article>
</template>
