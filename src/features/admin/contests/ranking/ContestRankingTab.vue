<script setup lang="ts">
import type { EditableContest } from '@/api/types/contest-editing';
import OfficialRankingCard from './OfficialRankingCard.vue';
import RankingLinkCard from './RankingLinkCard.vue';

/** One column at the form width: the public link first, then the official ranking. */
const props = defineProps<{ contest: EditableContest }>();
</script>

<template>
  <div class="flex max-w-(--qa-form) flex-col gap-6">
    <RankingLinkCard :contest-key="props.contest.key" />
    <OfficialRankingCard :contest-key="props.contest.key" />
  </div>
</template>
