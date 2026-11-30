<script setup lang="ts" generic="Value extends string | number">
import { cn } from 'cn';
import { computed, nextTick, onMounted, ref, watch } from 'vue';
import type { RouteLocationRaw } from 'vue-router';
import { RouterLink } from 'vue-router';
import { toggleVariants } from '@/components/shadcn/toggle';
import Chip from './Chip.vue';
import StatusMark from './StatusMark.vue';
import { useSlidingPill } from './use-sliding-pill';

export interface SegmentOption<V extends string | number = string> {
  value: V;
  label: string;
  /** A link segment (the choice lives in the URL, `aria-current="page"`); otherwise a toggle button (`aria-pressed`). */
  to?: RouteLocationRaw;
  /** A count chip after the label; hidden at 0. */
  count?: number;
  countLabel?: string;
  countTestid?: string;
  /** A short word in a small chip after the label ("Chưa có"): a state of the choice, not a number. */
  badge?: string;
  /**
   * A `StatusMark` after the label, read as its `label`: `accent` (a dot) says the choice holds unsaved edits, `danger`
   * (an alert icon) something to fix. `alertLabel` is the danger mark's shorthand.
   */
  dot?: SegmentDot;
  /** The danger mark after the label, read as this text: the choice holds something to fix (a field error). */
  alertLabel?: string;
  testid?: string;
}

export interface SegmentDot {
  label: string;
  tone: 'accent' | 'danger';
}

/**
 * One choice out of a few, as pills inside one pill frame. `md` fills its width with equal segments (settings);
 * `sm` is the admin chip density (a 44 px segment on a coarse pointer) and wraps on a narrow phone instead of being clipped, the
 * current segment scrolled into view when the row still overflows. Links make it a `nav`; buttons a `group` of `aria-pressed` toggles.
 */
const props = withDefaults(
  defineProps<{
    label: string;
    options: ReadonlyArray<SegmentOption<Value>>;
    modelValue: Value | null;
    size?: 'md' | 'sm';
    disabled?: boolean;
  }>(),
  { size: 'md' },
);
const emit = defineEmits<{ 'update:modelValue': [value: Value] }>();
const isNav = computed(() => props.options.some((option) => option.to));
const frame = ref<HTMLElement | null>(null);
const pill = ref<HTMLElement | null>(null);
useSlidingPill(frame, pill, '[aria-current="page"], [aria-pressed="true"]', [
  () => props.modelValue,
  () =>
    props.options
      .map((option) => `${option.value}${option.label}${option.count ?? ''}${option.badge ?? ''}`)
      .join('|'),
  () => props.size,
]);

function revealCurrent() {
  const box = frame.value;
  const segment = box?.querySelector<HTMLElement>('[aria-current="page"], [aria-pressed="true"]');
  if (!box || !segment || box.scrollWidth <= box.clientWidth) return;
  box.scrollLeft = segment.offsetLeft - (box.clientWidth - segment.offsetWidth) / 2;
}
onMounted(revealCurrent);
watch(
  () => props.modelValue,
  () => void nextTick(revealCurrent),
);

function stateOf(option: SegmentOption<Value>) {
  const isCurrent = option.value === props.modelValue;
  if (option.to) return { to: option.to, 'aria-current': isCurrent ? 'page' : undefined };
  return { type: 'button', disabled: props.disabled, 'aria-pressed': isCurrent };
}

/**
 * The ToggleGroup look (src/components/shadcn/toggle-group): one hairline frame, segments on `toggleVariants`. The chosen segment's
 * muted fill is the sliding pill (transitions.dev 16), so a segment itself stays clear while it is on. `group-data` selectors of
 * shadcn's items need Reka's context and a segment can be a link, so the item classes come from `toggleVariants`.
 */
const FRAME = {
  md: 'relative flex rounded-control border border-input',
  sm: 'relative inline-flex max-w-full flex-wrap self-start overflow-x-auto rounded-control border border-input',
};
const SEGMENT = {
  md: 'h-auto min-h-(--qh-control) flex-1 px-2 leading-tight',
  sm: 'h-auto min-h-(--qh-control-sm) shrink-0 gap-1.5 px-3 font-semibold whitespace-nowrap',
};
/** Never opacity for a disabled segment: muted text, the chosen one keeps full contrast. */
const BASE = cn(
  toggleVariants({ variant: 'default', size: 'default' })
    .split(' ')
    .filter((token) => !token.startsWith('disabled:opacity'))
    .join(' '),
  't-tab text-muted-foreground aria-pressed:bg-transparent aria-pressed:text-foreground aria-[current=page]:text-foreground disabled:cursor-not-allowed disabled:text-muted-foreground disabled:hover:bg-transparent disabled:aria-pressed:text-foreground',
);
const segmentClass = (isCurrent: boolean) =>
  cn(BASE, SEGMENT[props.size], isCurrent && 'font-semibold');

/** The option's dot: its own, else the red one `alertLabel` names. */
function dotOf(option: SegmentOption<Value>): SegmentDot | undefined {
  if (option.dot) return option.dot;
  return option.alertLabel ? { label: option.alertLabel, tone: 'danger' } : undefined;
}
const segments = computed(() => props.options.map((option) => ({ option, dot: dotOf(option) })));
</script>

<template>
  <component
    :is="isNav ? 'nav' : 'div'"
    ref="frame"
    :role="isNav ? undefined : 'group'"
    :aria-label="label"
    :class="FRAME[size]"
  >
    <span aria-hidden="true" class="t-tabs-pill rounded-control bg-muted" ref="pill" />
    <component
      :is="option.to ? RouterLink : 'button'"
      v-for="{ option, dot } in segments"
      :key="option.value"
      v-bind="stateOf(option)"
      :data-testid="option.testid"
      :class="segmentClass(option.value === modelValue)"
      @click="option.to ? undefined : emit('update:modelValue', option.value)"
    >
      {{ option.label }}
      <Chip v-if="option.count" size="sm" class="font-mono tabular-nums">
        <span
          :data-testid="option.countTestid"
          :aria-hidden="option.countLabel ? 'true' : undefined"
          >{{ option.count }}</span
        >
        <span v-if="option.countLabel" class="sr-only">{{ option.countLabel }}</span>
      </Chip>
      <Chip v-if="option.badge" size="sm">{{ option.badge }}</Chip>
      <StatusMark
        v-if="dot"
        :data-testid="`${option.testid}-${dot.tone === 'danger' ? 'alert' : 'dot'}`"
        :tone="dot.tone"
        :label="dot.label"
      />
    </component>
  </component>
</template>
