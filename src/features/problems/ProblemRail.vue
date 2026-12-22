<script setup lang="ts">
import type { ProblemDetail } from '@/api/types/problems';
import ProblemLinksCard from './ProblemLinksCard.vue';
import ProblemMySubmissions from './ProblemMySubmissions.vue';
import ProblemSubmitCard from './ProblemSubmitCard.vue';
import type { ScoreScale } from './submit-result';

defineProps<{
  problem: ProblemDetail;
  isSignedIn: boolean;
  usesSheet: boolean;
  hasEditorial: boolean;
  scale: ScoreScale;
}>();
const open = defineModel<boolean>('open', { required: true });
</script>

<template>
  <div data-testid="problem-rail" class="flex min-w-0 flex-col gap-6">
    <ProblemSubmitCard v-if="!usesSheet" v-model:open="open" :is-signed-in="isSignedIn" />
    <ProblemMySubmissions v-if="isSignedIn" :code="problem.code" :scale="scale" />
    <ProblemLinksCard :problem="problem" :has-editorial="hasEditorial" />
  </div>
</template>
