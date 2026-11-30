<script setup lang="ts">
import AppButton from '@/components/ui/AppButton.vue';
import Chip from '@/components/ui/Chip.vue';
import { Star } from 'lucide-vue-next';
import type { Balloon } from '@/api/types/contest-ops';
import { ratingTextClass } from '@/lib/tier-classes';
import { formatClock } from '@/lib/format-date';
import { isDelivered, solvedAtText, swatchClassOf } from './balloon-queue';

/** `showState`: the list mixes waiting and delivered rows (the "all" view), so each says which it is. */
defineProps<{ balloon: Balloon; isBusy: boolean; showState?: boolean }>();
const emit = defineEmits<{ toggle: [] }>();
</script>

<template>
  <li
    data-testid="balloon-row"
    class="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-2 border-t border-border px-4 py-3 first:border-t-0 sm:grid-cols-[auto_minmax(0,1fr)_auto_auto]"
  >
    <span
      :data-swatch="balloon.problemLabel"
      :class="[
        'inline-flex size-11 items-center justify-center rounded-full border text-subtitle leading-7 font-bold',
        swatchClassOf(balloon.problemLabel),
      ]"
      >{{ balloon.problemLabel }}</span
    >
    <div class="min-w-0">
      <p
        class="flex items-center gap-2 font-semibold"
        :class="ratingTextClass(balloon.team.rating)"
      >
        <span class="truncate">{{ balloon.team.username }}</span>
        <Chip v-if="showState" :tone="isDelivered(balloon) ? 'success' : 'warning'">{{
          $t(isDelivered(balloon) ? 'balloons.states.delivered' : 'balloons.states.pending')
        }}</Chip>
      </p>
      <p class="text-sm text-muted-foreground">
        {{ balloon.problemCode }} ·
        <span class="font-mono tabular-nums">{{ solvedAtText(balloon.solvedAt) }}</span>
        <template v-if="isDelivered(balloon) && balloon.deliveredAt">
          ·
          {{
            $t('balloons.deliveredBy', {
              name: balloon.deliveredBy ?? '—',
              time: formatClock(balloon.deliveredAt),
            })
          }}
        </template>
      </p>
    </div>
    <span
      v-if="balloon.isFirst"
      data-testid="first-solve"
      class="inline-flex items-center gap-1 rounded-pill bg-first-solve px-2.5 py-1 text-sm font-semibold text-first-solve-text"
    >
      <Star class="size-4" aria-hidden="true" />{{ $t('balloons.first') }}
    </span>
    <span v-else class="hidden sm:block" />
    <AppButton
      :tone="isDelivered(balloon) ? 'secondary' : 'primary'"
      :loading="isBusy"
      class="col-span-2 sm:col-span-1"
      @click="emit('toggle')"
    >
      {{ isDelivered(balloon) ? $t('common.undo') : $t('balloons.deliver')
      }}<span class="sr-only">
        {{
          $t('balloons.rowName', { label: balloon.problemLabel, team: balloon.team.username })
        }}</span
      >
    </AppButton>
  </li>
</template>
