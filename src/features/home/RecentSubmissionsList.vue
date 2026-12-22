<script setup lang="ts">
import { computed } from 'vue';
import EmptyState from '@/components/EmptyState.vue';
import Card from '@/components/ui/Card.vue';
import LanguageLabel from '@/components/language/LanguageLabel.vue';
import SeeAllLink from '@/components/ui/SeeAllLink.vue';
import QueryState from '@/components/QueryState.vue';
import SkeletonBlock from '@/components/SkeletonBlock.vue';
import VerdictBadge from '@/components/VerdictBadge.vue';
import { formatRelative } from '@/lib/format-date';
import { useNow } from '@/lib/use-now';
import { ROW_CUE_CLASSES } from '@/lib/row-cue';
import { submissionVerdictOf } from '@/lib/verdicts';
import type { VerdictTone } from '@/lib/verdicts';
import { useLocaleStore } from '@/stores/locale.store';
import { useRecentSubmissionsQuery } from './home.queries';

/** The five newest submissions, a card of the main column (signed-in viewers only). */
const VISIBLE = 5;
const props = defineProps<{ username: string }>();
const {
  data: submissions,
  isPending,
  error,
  refetch,
} = useRecentSubmissionsQuery(() => props.username);
const locale = useLocaleStore();
const now = useNow(60_000);
/**
 * A light tint by outcome (accepted green, wrong red, queued or judging amber); the verdict badge
 * in the row says it in words.
 */
const CUE_OF_TONE: Partial<Record<VerdictTone, string>> = {
  ac: ROW_CUE_CLASSES.positive,
  wa: ROW_CUE_CLASSES.destructive,
  pending: ROW_CUE_CLASSES.warning,
};
const cueOf = (item: Parameters<typeof submissionVerdictOf>[0]) =>
  CUE_OF_TONE[submissionVerdictOf(item).tone] ?? 'bg-card';
const visible = computed(() => (submissions.value ?? []).slice(0, VISIBLE));
</script>

<template>
  <Card data-testid="recent-submissions" padding="lg" :title="$t('home.recentSubmissions')">
    <template #actions>
      <SeeAllLink :to="{ name: 'submissions', query: { user: username } }">{{
        $t('common.viewAll')
      }}</SeeAllLink>
    </template>
    <QueryState :loading="isPending" :error="error" @retry="refetch()">
      <template #skeleton>
        <ul class="flex flex-col gap-2">
          <li
            v-for="row in VISIBLE"
            :key="row"
            class="flex flex-wrap items-center gap-x-3.5 gap-y-1 rounded-row bg-card px-3.5 py-3"
          >
            <SkeletonBlock round class="size-10 shrink-0" />
            <span class="min-w-32 flex-1">
              <span class="block font-semibold"><SkeletonBlock text class="w-2/3" /></span>
              <span class="block text-meta"><SkeletonBlock text class="w-1/3" /></span>
            </span>
            <span class="ml-auto text-meta"><SkeletonBlock text class="w-24" /></span>
          </li>
        </ul>
      </template>

      <EmptyState v-if="!visible.length" compact class="justify-center">{{
        $t('home.noSubmissions')
      }}</EmptyState>
      <ul v-else class="flex flex-col gap-2">
        <li v-for="item in visible" :key="item.id">
          <RouterLink
            :to="{ name: 'submission', params: { id: item.id } }"
            class="flex flex-wrap items-center gap-x-3.5 gap-y-1 rounded-row px-3.5 py-3 text-foreground transition-colors hover:bg-accent"
            :class="cueOf(item)"
          >
            <VerdictBadge :verdict="submissionVerdictOf(item)" />
            <span class="min-w-32 flex-1">
              <span class="block truncate font-semibold">{{ item.problem?.name ?? '—' }}</span>
              <span class="flex min-w-0 items-center gap-1 text-meta text-muted-foreground"
                >{{ $t(submissionVerdictOf(item).labelKey) }} ·
                <LanguageLabel v-if="item.language" :language="item.language" /><template v-else
                  >—</template
                ></span
              >
            </span>
            <span class="ml-auto text-right text-meta text-muted-foreground tabular-nums">
              {{ item.time !== null ? `${item.time.toFixed(2)}s · ` : ''
              }}{{ formatRelative(item.date, now, locale.locale) }}
            </span>
          </RouterLink>
        </li>
      </ul>
    </QueryState>
  </Card>
</template>
