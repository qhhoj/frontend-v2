<script setup lang="ts">
import { computed, watch } from 'vue';
import { COUNTDOWN_TONE_CLASSES, countdownUrgency } from '@/lib/contest-time';
import { useCountdownText } from '@/lib/use-countdown-text';
import { useNow } from '@/lib/use-now';

/**
 * The time left of a running contest, as `CountdownTimer` shows it (same words, same clock), coloured by how little is left:
 * amber under 15 minutes, red under 5. The digits still say it; colour only adds. Only for a countdown to an end.
 */
const props = defineProps<{ until: string }>();
const emit = defineEmits<{ elapsed: [] }>();
const countdownText = useCountdownText();
const now = useNow();
const remaining = computed(() =>
  Math.max(0, Math.floor((Date.parse(props.until) - now.value) / 1000)),
);
const text = computed(() => countdownText(remaining.value));
const tone = computed(() => COUNTDOWN_TONE_CLASSES[countdownUrgency(remaining.value)]);
watch(remaining, (seconds) => seconds === 0 && emit('elapsed'));
</script>

<template>
  <time role="timer" :datetime="until" class="font-mono tabular-nums" :class="tone">{{
    text
  }}</time>
</template>
