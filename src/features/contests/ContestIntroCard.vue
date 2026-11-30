<script setup lang="ts">
import type { ContestDetail } from '@/api/types/contests';
import Card from '@/components/ui/Card.vue';
import UserContent from '@/components/UserContent.vue';

defineProps<{ contest: ContestDetail }>();
</script>

<template>
  <Card
    v-if="contest.descriptionHtml"
    data-testid="contest-intro"
    padding="md"
    :title="$t('contests.rules.intro')"
  >
    <UserContent :html="contest.descriptionHtml" />
  </Card>
</template>
