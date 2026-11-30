<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue';
import { formatNumber } from '@/lib/format';
import { useMotionAllowed } from '@/lib/use-motion-allowed';
import { useLocaleStore } from '@/stores/locale.store';
import { paint, roll } from './spinning-counter';

/**
 * A number whose changes are seen. `value` is the number; `formatter` turns it into the text (default: `formatNumber` in the
 * viewer's locale; pass your own for scores, units or durations: `(n) => formatFixed(n, 2)`). `variant` is how loud the change is:
 * `subtle` (transitions.dev 36, the default) cross-fades only the changed digits, rising or falling with the value, for what
 * changes often (a countdown, a live count); `pop` (02) swaps them on a drum with a bounce, for a value whose change should be
 * noticed (a score, a rank); `spin` (26) rolls every digit through 0-9 and lands with a spring, for an event (a rating change).
 * The first value never animates; a later one does. Assistive tech gets the full text once (an `sr-only` copy; the digits are
 * `aria-hidden`); the digits use tabular numerals. Under reduced motion and in low-power mode it is the plain text.
 */
const props = withDefaults(
  defineProps<{
    value: number;
    formatter?: (value: number) => string;
    variant?: 'subtle' | 'pop' | 'spin';
  }>(),
  { formatter: undefined, variant: 'subtle' },
);
const locale = useLocaleStore();
const motion = useMotionAllowed();
const format = (value: number) =>
  props.formatter ? props.formatter(value) : formatNumber(value, locale.locale);
const text = computed(() => format(props.value));

/** What the last change came from: the old text and value, and a counter that re-creates the digits so the keyframes replay. */
const last = ref<{ text: string; value: number } | null>(null);
const run = ref(0);
/** The digits settle back to plain text once the keyframes are over, so the page holds no hidden old digits. */
const settled = ref(true);
const SETTLE_MS = 900;
let settleTimer: ReturnType<typeof setTimeout> | undefined;
const reel = ref<HTMLElement | null>(null);
let cancel: (() => void) | undefined;

watch(
  () => props.value,
  async (next, old) => {
    if (next === old) return;
    const oldText = format(old);
    last.value = { text: oldText, value: old };
    run.value += 1;
    settled.value = false;
    clearTimeout(settleTimer);
    settleTimer = setTimeout(() => (settled.value = true), SETTLE_MS);
    if (props.variant === 'spin' && motion.value) {
      await nextTick();
      cancel?.();
      if (reel.value) cancel = roll(reel.value, oldText, text.value);
    }
  },
);
/** The drums are built when the element appears (first paint, or motion allowed again) and when the text changes without a value change (a locale switch). */
watch(
  [reel, text],
  ([el, now], [, before]) => {
    if (el && (now !== before || run.value === 0)) {
      cancel?.();
      paint(el, now);
    }
  },
  { flush: 'post' },
);
onBeforeUnmount(() => {
  cancel?.();
  clearTimeout(settleTimer);
});

interface Cell {
  ch: string;
  old?: string;
  plain?: boolean;
  stagger?: 1 | 2;
}
const DIGIT = /\d/;
/** The cells of the changed text: unchanged characters stay plain, changed digits get a slot holding the old one. */
const cells = computed<Cell[]>(() => {
  const now = text.value;
  const was = last.value?.text ?? '';
  if (props.variant === 'subtle') {
    const sameLength = was.length === now.length;
    return [...now].map((ch, index) =>
      sameLength && was[index] === ch
        ? { ch, plain: true }
        : { ch, old: sameLength ? was[index] : undefined },
    );
  }
  let same = 0;
  while (same < was.length && same < now.length && was[same] === now[same]) same += 1;
  return [...now].map((ch, index) => {
    if (index < same || !DIGIT.test(ch)) return { ch, plain: true };
    const fromEnd = now.length - 1 - index;
    const oldCh = was[was.length - (now.length - index)];
    return {
      ch,
      old: oldCh && DIGIT.test(oldCh) ? oldCh : undefined,
      stagger: fromEnd === 1 ? 1 : fromEnd === 0 ? 2 : undefined,
    };
  });
});
const direction = computed(() => ((last.value?.value ?? 0) <= props.value ? 1 : -1));
const animating = computed(
  () => motion.value && run.value > 0 && !settled.value && props.variant !== 'spin',
);
</script>

<template>
  <span
    v-if="props.variant === 'spin' && motion"
    class="inline-flex items-baseline align-baseline tabular-nums"
  >
    <span class="sr-only">{{ text }}</span>
    <span ref="reel" aria-hidden="true" class="t-reel" />
  </span>
  <span v-else-if="animating" class="inline-flex items-baseline tabular-nums">
    <span class="sr-only">{{ text }}</span>
    <span v-if="variant === 'pop'" :key="run" aria-hidden="true" class="t-digit-group is-animating">
      <template v-for="(cell, index) in cells" :key="index">
        <span v-if="cell.plain" class="t-digit" data-same>{{ cell.ch }}</span>
        <span v-else class="t-digit-slot" :data-stagger="cell.stagger">
          <span v-if="cell.old" aria-hidden="true" class="t-digit-old">{{ cell.old }}</span>
          <span class="t-digit">{{ cell.ch }}</span>
        </span>
      </template>
    </span>
    <span
      v-else
      :key="run"
      aria-hidden="true"
      class="t-subtle-number is-animating"
      :style="{ '--subtle-dir': direction }"
    >
      <template v-for="(cell, index) in cells" :key="index">
        <template v-if="cell.plain">{{ cell.ch }}</template>
        <span v-else class="t-subtle-slot">
          <span v-if="cell.old" aria-hidden="true" class="t-subtle-old">{{ cell.old }}</span>
          <span class="t-subtle-new">{{ cell.ch }}</span>
        </span>
      </template>
    </span>
  </span>
  <span v-else class="tabular-nums">{{ text }}</span>
</template>
