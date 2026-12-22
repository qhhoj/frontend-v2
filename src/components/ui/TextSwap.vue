<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from 'vue';
import { useMotionAllowed } from '@/lib/use-motion-allowed';

/**
 * Text that animates when `text` changes. The DOM holds the new text at once, so screen readers,
 * tests and layout never wait.
 */
const props = defineProps<{ text: string }>();
const motion = useMotionAllowed();
const old = ref<string | null>(null);
const run = ref(0);
let timer: ReturnType<typeof setTimeout> | undefined;

/**
 * `--text-swap-dur` in ms (the copy is removed by a timer, not by animationend, which never fires
 * where animations are off).
 */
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
