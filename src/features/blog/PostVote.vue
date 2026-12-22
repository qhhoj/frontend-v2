<script setup lang="ts">
import { useQueryClient } from '@tanstack/vue-query';
import { computed } from 'vue';
import { votePost } from '@/api/blog.api';
import type { PostListItem } from '@/api/types/blog';
import type { VoteScore } from '@/api/types/votes';
import VoteControl from '@/components/VoteControl.vue';
import { voteDisabledKey } from '@/features/vote/vote-rules';
import { useSessionStore } from '@/stores/session.store';

/** A post's vote; `showReason` also says beside it why the viewer cannot vote. */
defineOptions({ inheritAttrs: false });
const props = defineProps<{
  post: Pick<PostListItem, 'id' | 'authors' | 'score' | 'viewerVote'>;
  showReason?: boolean;
}>();
const session = useSessionStore();
const queryClient = useQueryClient();
const canVote = computed(
  () =>
    session.user !== null && !props.post.authors.some((author) => author.id === session.user?.id),
);
const reasonKey = computed(() => voteDisabledKey(session.user !== null));
const send = (score: VoteScore) => votePost(props.post.id, score);
const refreshPosts = () => queryClient.invalidateQueries({ queryKey: ['posts'] });
</script>

<template>
  <VoteControl
    v-bind="$attrs"
    orientation="row"
    :score="post.score"
    :viewer-vote="post.viewerVote"
    :can-vote="canVote"
    :disabled-reason="$t(reasonKey)"
    :send="send"
    @voted="refreshPosts"
  />
  <span v-if="showReason && !canVote" class="text-meta text-muted-foreground">
    {{ $t(reasonKey) }}
  </span>
</template>
