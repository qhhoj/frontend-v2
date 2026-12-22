<script setup lang="ts">
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import type { LeaderboardSort } from '@/api/types/users';
import { useRankQuery } from '@/features/users/users.queries';
import { formatNumber } from '@/lib/format';
import { useLocaleStore } from '@/stores/locale.store';
import { useSessionStore } from '@/stores/session.store';
import { rankLocation, rowAnchor } from './leaderboard-columns';
import { revealRow } from './reveal-row';

/**
 * The viewer's rank on this sort, as a button that scrolls to their row. It shows nothing while it
 * loads, on a failure or off the board.
 */
const props = defineProps<{ sort: LeaderboardSort }>();
const session = useSessionStore();
const router = useRouter();
const locale = useLocaleStore();
const username = computed(() => session.user?.username ?? '');
const { data: rank } = useRankQuery(username, () => props.sort);

/** Going to the URL the board is already on is no navigation, so the row is revealed here. */
const findMe = async () => {
  const failure = await router.push(rankLocation(props.sort, rank.value!.page, username.value));
  if (failure) revealRow(rowAnchor(username.value));
};
</script>

<template>
  <span v-if="rank" data-testid="my-rank">
    ·
    <button
      type="button"
      class="inline-flex items-center font-semibold text-primary-text hover:underline touch:-my-3 touch:min-h-11"
      :aria-label="$t('leaderboard.findMe')"
      @click="findMe"
    >
      {{ $t('leaderboard.myRank') }}: #{{ formatNumber(rank.rank, locale.locale) }}
    </button>
  </span>
</template>
