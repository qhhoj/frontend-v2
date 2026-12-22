<script setup lang="ts">
import AppButton from '@/components/ui/AppButton.vue';
import { computed } from 'vue';
import BitMascot from '@/components/BitMascot.vue';
import AnimatedNumber from '@/components/ui/AnimatedNumber.vue';
import SkeletonBlock from '@/components/SkeletonBlock.vue';
import StatGrid from '@/components/ui/StatGrid.vue';
import { formatNumber } from '@/lib/format';
import { PLACEMENT_LOOKS } from '@/mascot/bit-sprite';
import { translate } from '@/i18n';
import { useLocaleStore } from '@/stores/locale.store';
import { useHomeQuery } from '@/features/community/community.queries';

/**
 * The visitor's top of the home page, shaped like the signed-in one: the pitch beside one Bit and the one primary
 * ("Đăng ký tài khoản", "Đăng nhập" next to it), then one strip of the site's counts. The strip never blocks the pitch: its
 * tiles show a skeleton while `GET /home` loads and the strip is hidden when it fails. On phones the strip and the sign-in
 * button are hidden (the top bar has the sign-in) so the running contest and the first post are on the first screen.
 */
const locale = useLocaleStore();
const { data: home, isPending, isLoadingError } = useHomeQuery();
const counts = computed(() => home.value?.counts ?? null);
const COUNT_KEYS = ['users', 'problems', 'submissions', 'contests'] as const;
const tiles = computed(() =>
  COUNT_KEYS.map((key) => ({
    label: translate(`home.anon.counts.${key}`),
    value: counts.value ? counts.value[key] : 0,
  })),
);
const formatCount = (value: number) => formatNumber(value, locale.locale);
</script>

<template>
  <div data-testid="anonymous-hero" class="flex flex-col gap-6">
    <div class="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
      <div class="flex min-w-0 items-center gap-4">
        <!-- The page's one Bit: a 48 px box beside the title, as in the signed-in greeting. -->
        <BitMascot
          data-testid="home-bit"
          :look="PLACEMENT_LOOKS.hero"
          blinks
          :label="$t('home.anon.bit')"
          class="shrink-0 [--bit-px:3px]"
        />
        <div class="min-w-0">
          <h1 class="page-title">{{ $t('home.anon.title') }}</h1>
          <p class="max-w-2xl text-sm text-muted-foreground">{{ $t('home.anon.body') }}</p>
        </div>
      </div>
      <div class="flex flex-wrap items-center gap-2.5">
        <AppButton tone="primary" to="/register">{{ $t('home.anon.register') }}</AppButton>
        <AppButton to="/login" class="max-sm:hidden">{{ $t('home.anon.signIn') }}</AppButton>
        <RouterLink
          to="/problems"
          class="inline-flex min-h-10 touch:min-h-11 items-center px-3 font-semibold text-primary-text hover:underline"
          >{{ $t('home.anon.problems') }}</RouterLink
        >
      </div>
    </div>
    <StatGrid
      v-if="!isLoadingError"
      data-testid="home-counts"
      mode="stat"
      :cols="4"
      :items="tiles"
      class="max-sm:hidden"
    >
      <template #value="{ item }">
        <AnimatedNumber v-if="counts" :value="Number(item.value)" :formatter="formatCount" />
        <SkeletonBlock v-else-if="isPending" text data-skeleton-region="counts" class="h-7 w-20" />
      </template>
    </StatGrid>
  </div>
</template>
