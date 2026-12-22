<script setup lang="ts">
import type { SubmissionDetail } from '@/api/types/submissions';
import LanguageLabel from '@/components/language/LanguageLabel.vue';
import UserLink from '@/components/UserLink.vue';
import VerdictBadge from '@/components/VerdictBadge.vue';
import { submissionVerdictOf } from '@/lib/verdicts';
import { submissionShortId } from './submission-short-id';

/**
 * One side's card above the diff (side, short id, verdict, author, problem and language). The
 * detail may be missing (forbidden).
 */
defineProps<{ label: string; id: string; detail: SubmissionDetail | undefined }>();
</script>

<template>
  <div
    data-testid="diff-side-header"
    class="flex min-w-0 flex-col gap-1 rounded-row border border-border bg-muted px-4 py-3"
  >
    <p class="flex flex-wrap items-center gap-2">
      <span class="text-caption leading-4 font-semibold text-muted-foreground">{{ label }}</span>
      <RouterLink
        :to="{ name: 'submission', params: { id } }"
        class="font-mono font-semibold text-foreground hover:underline"
        >{{ submissionShortId(id) }}</RouterLink
      >
      <VerdictBadge v-if="detail" :verdict="submissionVerdictOf(detail)" size="sm" />
      <UserLink v-if="detail?.user" :username="detail.user.username" :rating="detail.user.rating" />
    </p>
    <p
      v-if="detail"
      class="flex min-w-0 items-center gap-1 text-sm whitespace-nowrap text-muted-foreground"
    >
      <span class="min-w-0 truncate">{{ detail.problem?.name ?? '—' }}</span> ·
      <LanguageLabel v-if="detail.language" :language="detail.language" />
      <template v-else>—</template>
    </p>
  </div>
</template>
