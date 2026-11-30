<script setup lang="ts">
import Chip from '@/components/ui/Chip.vue';
import ProgressBar from '@/components/ui/ProgressBar.vue';
import { computed } from 'vue';
import type { ContestListItem } from '@/api/types/contests';
import SeeAllLink from '@/components/ui/SeeAllLink.vue';
import Card from '@/components/ui/Card.vue';
import QueryState from '@/components/QueryState.vue';
import SkeletonBlock from '@/components/SkeletonBlock.vue';
import ContestChips from '@/features/contests/ContestChips.vue';
import PhasePill from '@/features/contests/PhasePill.vue';
import { useSpanText } from '@/features/contests/use-span-text';
import { useRunningContestsQuery } from '@/features/community/community.queries';
import { contestProgress, spanMessage } from '@/lib/contest-time';
import { formatNumber } from '@/lib/format';
import { ROW_CUE_CLASSES } from '@/lib/row-cue';
import { useNow } from '@/lib/use-now';
import { useLocaleStore } from '@/stores/locale.store';

/**
 * Two running contests at most, as rows with a green start edge (a live contest is a gain: `positive`); the bar and the time
 * left move every 30 s, which is a minute's precision. With none running the card is not drawn: an empty feed is noise on the home page.
 */
const { data, isPending, error, refetch } = useRunningContestsQuery(2);
const contests = computed(() => data.value?.items ?? []);
const now = useNow(30_000);
const locale = useLocaleStore();
const spanText = useSpanText();
const percentOf = (contest: ContestListItem) =>
  Math.round(contestProgress(contest, now.value) * 100);
const timeLeftOf = (contest: ContestListItem) =>
  spanText(spanMessage((Date.parse(contest.endTime) - now.value) / 1000));
</script>

<template>
  <Card
    v-if="isPending || error || contests.length"
    data-testid="running-contests"
    padding="lg"
    :title="$t('home.anon.running')"
  >
    <template #actions>
      <Chip size="md" class="tabular-nums">{{ contests.length }}</Chip>
      <SeeAllLink :to="{ name: 'contests' }">{{ $t('home.anon.allContests') }}</SeeAllLink>
    </template>
    <QueryState :loading="isPending" :error="error" @retry="refetch()">
      <template #skeleton>
        <!-- The loaded rows' own lines, so the card keeps its height when the contests arrive. -->
        <div data-skeleton-region="running-contest" class="flex flex-col gap-2">
          <div
            v-for="row in 2"
            :key="row"
            class="flex flex-col gap-2 rounded-row border-l-3 border-l-border bg-muted/40 px-4 py-3"
          >
            <SkeletonBlock pill class="h-7 w-32" />
            <p class="text-title leading-6 font-semibold"><SkeletonBlock text class="w-3/4" /></p>
            <p class="text-meta"><SkeletonBlock text class="w-1/2" /></p>
            <SkeletonBlock pill class="h-2 w-full" />
          </div>
        </div>
      </template>
      <ul v-if="contests.length" class="flex flex-col gap-2">
        <li
          v-for="contest in contests"
          :key="contest.key"
          class="relative flex flex-col gap-2 rounded-row px-4 py-3 transition-colors hover:bg-accent"
          :class="ROW_CUE_CLASSES.positive"
        >
          <div class="flex flex-wrap items-center gap-1.5">
            <PhasePill phase="running" />
            <ContestChips :contest="contest" />
            <span class="ml-auto text-sm font-semibold tabular-nums">
              {{ $t('contests.list.timeLeft', { span: timeLeftOf(contest) }) }}
            </span>
          </div>
          <h3 class="text-title leading-6 font-semibold">
            <!-- The name is the row's real link; its box covers the whole row. -->
            <RouterLink
              :to="{ name: 'contest', params: { key: contest.key } }"
              class="after:absolute after:inset-0 after:content-[''] hover:text-primary-text"
              >{{ contest.name }}</RouterLink
            >
          </h3>
          <p class="text-meta text-muted-foreground">
            {{
              $t('home.anon.contestants', {
                key: contest.key,
                count: formatNumber(contest.userCount, locale.locale),
              })
            }}
          </p>
          <ProgressBar
            :value="percentOf(contest)"
            tone="success"
            :label="$t('home.anon.elapsed', { percent: percentOf(contest) })"
          />
        </li>
      </ul>
    </QueryState>
  </Card>
</template>
