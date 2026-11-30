<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from 'vue';
import { useMotionAllowed } from '@/lib/use-motion-allowed';

/**
 * A line of text that swaps in place when `text` changes (transitions.dev 04, text states swap): the new text rises in with a
 * blur while the old one leaves upward as an `aria-hidden` copy. The DOM holds the new text at once, so a screen reader, a test
 * and the layout never wait for the animation; the old copy goes after `--text-swap-dur`. Nothing moves under reduced motion or in
 * low-power mode. Text that is set once on mount does not animate. AppButton, SaveBar and CopyButton use it; a page does not need to.
 */
const props = defineProps<{ text: string }>();
const motion = useMotionAllowed();
const old = ref<string | null>(null);
const run = ref(0);
let timer: ReturnType<typeof setTimeout> | undefined;

/** `--text-swap-dur` in ms (the copy is removed by a timer, not by animationend, which never fires where animations are off). */
function swapMs(): number {
  const raw = getComputedStyle(document.documentElement).getPropertyValue('--text-swap-dur');
  const value = parseFloat(raw);
  return Number.isFinite(value) ? (raw.includes('ms') ? value : value * 1000) : 150;
}

watch(
  () => props.text,
  (_next, prev) => {
    if (!motion.value) return;
    clearTimeout(timer);
    old.value = prev || null;
    run.value += 1;
    timer = setTimeout(() => (old.value = null), swapMs() + 40);
  },
);
onBeforeUnmount(() => clearTimeout(timer));
</script>

<template>
  <span class="t-text-swap"
    ><span v-if="old" aria-hidden="true" class="t-text-swap-old">{{ old }}</span
    ><span :key="run" :class="run > 0 && 't-text-swap-new'">{{ text }}</span></span
  >
</template>
