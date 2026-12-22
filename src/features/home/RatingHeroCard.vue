<script setup lang="ts">
import { TrendingDown, TrendingUp } from 'lucide-vue-next';
import { computed } from 'vue';
import { loadErrorOf } from '@/api/load-error';
import BitMascot from '@/components/BitMascot.vue';
import AnimatedNumber from '@/components/ui/AnimatedNumber.vue';
import Chip from '@/components/ui/Chip.vue';
import StatGrid from '@/components/ui/StatGrid.vue';
import QueryState from '@/components/QueryState.vue';
import SkeletonBlock from '@/components/SkeletonBlock.vue';
import { useRatingHistoryQuery, useUserPageQuery } from '@/features/users/users.queries';
import { translate } from '@/i18n';
import { formatNumber, greetingKey } from '@/lib/format';
import { ratingTier, tierColor } from '@/lib/rating-tiers';
import { PLACEMENT_LOOKS } from '@/mascot/bit-sprite';
import { useLocaleStore } from '@/stores/locale.store';
import ContinueButton from './ContinueButton.vue';

/**
 * The signed-in viewer's top of the home page: a greeting with the one primary ("Tiếp tục"), then one strip of figures
 * (rating, solved, points, rank). The strip is the only place the numbers live; the recent submissions are a card of
 * their own in the page's main column.
 */
const props = defineProps<{ username: string }>();
const { data: user, isPending, error, refetch } = useUserPageQuery(() => props.username);
const {
  data: history,
  error: historyError,
  refetch: refetchHistory,
} = useRatingHistoryQuery(() => props.username);
const loadError = computed(() =>
  loadErrorOf({ data: user, error }, { data: history, error: historyError }),
);
const locale = useLocaleStore();

const ratings = computed(() =>
  (history.value ?? [])
    .filter((entry) => entry.rating !== null)
    .sort((left, right) => Date.parse(left.endTime) - Date.parse(right.endTime))
    .map((entry) => entry.rating!),
);
const delta = computed(() =>
  ratings.value.length >= 2 ? ratings.value.at(-1)! - ratings.value.at(-2)! : null,
);
const tier = computed(() => ratingTier(user.value?.rating ?? null));
const greeting = greetingKey(new Date().getHours());
/** An unrated student has no rating tile: the strip starts with the problems solved, a number that can grow every day. */
const isRated = computed(() => tier.value !== null);
const RATING_LABEL = translate('home.rating');
const POINTS_LABEL = translate('home.points');
const RANK_LABEL = translate('home.rank');
const SKELETON_TILES = 4;
const tiles = computed(() =>
  user.value
    ? [
        ...(isRated.value
          ? [
              {
                label: RATING_LABEL,
                value: user.value.rating ?? 0,
                tone: tierColor(tier.value),
                hint: translate(`tiers.${tier.value}`),
              },
            ]
          : []),
        {
          label: translate('home.solved'),
          value: user.value.problemCount,
          tone: 'success' as const,
        },
        { label: POINTS_LABEL, value: user.value.performancePoints },
        { label: RANK_LABEL, value: user.value.rank },
      ]
    : [],
);
const formatPoints = (value: number) => formatNumber(value, locale.locale, 1);
const formatRank = (value: number) => `#${value}`;
</script>

<template>
  <div data-testid="rating-hero" class="flex flex-col gap-6">
    <QueryState
      :loading="isPending"
      :error="loadError"
      @retry="
        () => {
          refetch();
          refetchHistory();
        }
      "
    >
      <template #skeleton>
        <div class="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <div class="flex items-center gap-4">
            <SkeletonBlock data-skeleton-region="bit" class="size-12 shrink-0" />
            <p data-skeleton-region="greeting" class="text-subtitle leading-7">
              <SkeletonBlock text class="w-56" />
            </p>
          </div>
          <SkeletonBlock pill class="h-(--qh-control) w-56 max-w-full" />
        </div>
        <div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div
            v-for="tile in SKELETON_TILES"
            :key="tile"
            data-skeleton-region="tile"
            class="min-w-0 rounded-row bg-muted p-4"
          >
            <p class="text-meta"><SkeletonBlock text class="w-14" /></p>
            <p class="font-mono text-stat"><SkeletonBlock text class="w-20" /></p>
          </div>
        </div>
      </template>
      <template v-if="user">
        <div class="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <div class="flex min-w-0 items-center gap-4">
            <!-- The page's one Bit: a 48 px box (3 px pixels), beside the greeting. -->
            <BitMascot
              data-testid="home-bit"
              :look="PLACEMENT_LOOKS.hero"
              blinks
              class="[--bit-px:3px]"
            />
            <div class="min-w-0">
              <p class="text-subtitle leading-7 font-semibold">{{ $t(greeting, { username }) }}</p>
              <p v-if="!isRated" data-testid="hero-caption" class="text-sm text-muted-foreground">
                {{ $t('home.solvedUnrated') }}
              </p>
            </div>
          </div>
          <ContinueButton :username="username" />
        </div>
        <StatGrid
          data-testid="rating-row"
          mode="stat"
          :cols="tiles.length === SKELETON_TILES ? 4 : 3"
          :items="tiles"
        >
          <template #value="{ item }">
            <span
              v-if="item.label === RATING_LABEL"
              class="flex flex-wrap items-center gap-x-3 gap-y-1"
            >
              <span data-testid="hero-figure"
                ><AnimatedNumber :value="Number(item.value)" variant="spin"
              /></span>
              <Chip
                v-if="delta !== null"
                :tone="delta >= 0 ? 'success' : 'danger'"
                :icon="delta >= 0 ? TrendingUp : TrendingDown"
                class="font-mono font-semibold"
              >
                <span aria-hidden="true">{{ delta >= 0 ? `+${delta}` : delta }}</span>
                <span class="sr-only">{{
                  $t('home.ratingDelta', { delta: delta >= 0 ? `+${delta}` : `${delta}` })
                }}</span>
              </Chip>
            </span>
            <AnimatedNumber
              v-else-if="item.label === POINTS_LABEL"
              :value="Number(item.value)"
              :formatter="formatPoints"
            />
            <AnimatedNumber
              v-else-if="item.label === RANK_LABEL"
              :value="Number(item.value)"
              variant="pop"
              :formatter="formatRank"
            />
            <AnimatedNumber v-else :value="Number(item.value)" />
          </template>
        </StatGrid>
      </template>
    </QueryState>
  </div>
</template>
