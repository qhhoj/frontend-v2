<script setup lang="ts">
import SegmentedControl from '@/components/ui/SegmentedControl.vue';
import AppButton from '@/components/ui/AppButton.vue';
import Card from '@/components/ui/Card.vue';
import { Pause, Play } from '@lucide/vue';
import { computed, ref } from 'vue';
import { formatDuration } from '@/lib/format';
import type { SolveMark } from './replay-timeline';
import { REPLAY_SPEEDS } from './use-replay-player';
import type { ReplaySpeed } from './use-replay-player';

/**
 * Player as one strip: play/pause, clock, the scrub track with first-solve dots and the speeds on
 * one row (the track wraps to its own line on a phone), then the legend.
 */
const props = defineProps<{
  seconds: number;
  durationSeconds: number;
  isPlaying: boolean;
  speed: ReplaySpeed;
  marks: SolveMark[];
}>();
const emit = defineEmits<{
  play: [];
  pause: [];
  seek: [seconds: number];
  speed: [speed: ReplaySpeed];
}>();

const clock = computed(() => formatDuration(props.seconds));
const total = computed(() => formatDuration(props.durationSeconds));
const togglePlay = () => (props.isPlaying ? emit('pause') : emit('play'));
/**
 * While the thumb is held, it stays where the hand put it: the running clock must not drag it away
 * (x300 moves 75 s a tick).
 */
const heldSecond = ref<number | null>(null);
const thumbSecond = computed(() => heldSecond.value ?? Math.floor(props.seconds));
const release = () => (heldSecond.value = null);
/** The release may land outside the slider, so it is heard on the window. */
function hold() {
  heldSecond.value = Math.floor(props.seconds);
  window.addEventListener('pointerup', release, { once: true });
  window.addEventListener('pointercancel', release, { once: true });
}
function onScrub(event: Event) {
  const second = Number((event.target as HTMLInputElement).value);
  if (heldSecond.value !== null) heldSecond.value = second;
  emit('seek', second);
}
const speedOptions = REPLAY_SPEEDS.map((option) => ({ value: option, label: `x${option}` }));
</script>

<template>
  <Card
    :aria-label="$t('replay.player.label')"
    data-replay-part="player"
    class="flex flex-col gap-2 p-4"
  >
    <div class="flex flex-wrap items-center gap-x-4 gap-y-3">
      <AppButton tone="primary" @click="togglePlay">
        <template #icon>
          <Pause v-if="isPlaying" class="size-4" aria-hidden="true" />
          <Play v-else class="size-4" aria-hidden="true" />
        </template>
        {{ isPlaying ? $t('replay.player.pause') : $t('replay.player.play') }}
      </AppButton>
      <p class="font-mono tabular-nums">
        {{ clock }} <span class="text-muted-foreground">/ {{ total }}</span>
      </p>
      <div class="relative order-last min-w-0 basis-full sm:order-none sm:flex-1 sm:basis-48">
        <span
          v-for="mark in marks"
          :key="mark.problemId"
          aria-hidden="true"
          data-testid="solve-mark"
          class="pointer-events-none absolute top-0 size-2 -translate-x-1/2 rounded-full bg-verdict-ac"
          :style="{ left: `${mark.percent}%` }"
        />
        <input
          type="range"
          min="0"
          :max="durationSeconds"
          step="1"
          :value="thumbSecond"
          :aria-label="$t('replay.player.scrub')"
          :aria-valuetext="clock"
          class="mt-2 h-(--qh-control) w-full accent-primary"
          @pointerdown="hold"
          @change="release"
          @input="onScrub"
        />
      </div>
      <SegmentedControl
        :label="$t('replay.player.speed')"
        :options="speedOptions"
        :model-value="speed"
        @update:model-value="(option) => emit('speed', option)"
      />
    </div>
    <p class="text-caption leading-4 text-muted-foreground">
      {{ $t('replay.player.marksLegend') }}
    </p>
  </Card>
</template>
