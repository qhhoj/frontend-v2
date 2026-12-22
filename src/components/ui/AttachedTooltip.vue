<script lang="ts">
/** Shared by every tooltip, so the next one along a toolbar knows the last one just closed. */
let lastClosedAt = 0;
</script>

<script setup lang="ts">
import { computed, inject, onBeforeUnmount, onMounted, ref } from 'vue';
import {
  Tooltip as ShadcnTooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/shadcn/tooltip';
import { useMediaQuery } from '@/lib/use-media-query';
import { TOOLTIP_PROVIDED } from './tooltip-context';

/**
 * The tooltip of an element that must stay the root of its own component (IconButton: its `$el` is the button, and openers
 * and focus return use it, which a tooltip wrapped around the trigger would turn into a text anchor). Put it inside the element
 * (a `position: relative` one): it adds an invisible anchor that covers its parent and listens on that parent for hover (mouse and
 * pen), keyboard focus and Escape. Same look and motion as `Tooltip`; nothing on touch, or without a `TooltipProvider`.
 */
const props = withDefaults(
  defineProps<{ label: string; side?: 'top' | 'right' | 'bottom' | 'left' }>(),
  { side: 'top' },
);
const HOVER_DELAY_MS = 300;
/** A tooltip closed this recently lets the next one open at once, as when moving along a toolbar. */
const SKIP_DELAY_MS = 400;

const provided = inject(TOOLTIP_PROVIDED, false);
const noHover = useMediaQuery('(hover: none)');
const active = computed(() => provided && Boolean(props.label) && !noHover.value);
const anchor = ref<HTMLElement | null>(null);
const open = ref(false);
let timer: ReturnType<typeof setTimeout> | undefined;
let stop: (() => void) | undefined;

function show(delay: number) {
  clearTimeout(timer);
  const wait = Date.now() - lastClosedAt < SKIP_DELAY_MS ? 0 : delay;
  timer = setTimeout(() => (open.value = true), wait);
}
function hide() {
  clearTimeout(timer);
  if (open.value) lastClosedAt = Date.now();
  open.value = false;
}

onMounted(() => {
  const host = anchor.value?.parentElement;
  if (!host) return;
  const enter = (event: PointerEvent) => event.pointerType !== 'touch' && show(HOVER_DELAY_MS);
  const focus = () => host.matches(':focus-visible') && show(0);
  const key = (event: KeyboardEvent) => event.key === 'Escape' && hide();
  host.addEventListener('pointerenter', enter);
  host.addEventListener('pointerleave', hide);
  host.addEventListener('pointerdown', hide);
  host.addEventListener('focusin', focus);
  host.addEventListener('focusout', hide);
  host.addEventListener('keydown', key);
  stop = () => {
    host.removeEventListener('pointerenter', enter);
    host.removeEventListener('pointerleave', hide);
    host.removeEventListener('pointerdown', hide);
    host.removeEventListener('focusin', focus);
    host.removeEventListener('focusout', hide);
    host.removeEventListener('keydown', key);
  };
});
onBeforeUnmount(() => {
  clearTimeout(timer);
  stop?.();
});
</script>

<template>
  <ShadcnTooltip v-if="active" :open="open" @update:open="(next: boolean) => !next && hide()">
    <TooltipTrigger as-child>
      <span ref="anchor" aria-hidden="true" class="pointer-events-none absolute inset-0" />
    </TooltipTrigger>
    <TooltipContent
      :side="side"
      :side-offset="6"
      class="t-tt rounded-cell border border-border px-2.5 py-1.5 text-caption font-medium shadow-md [&_svg]:hidden!"
    >
      {{ label }}
    </TooltipContent>
  </ShadcnTooltip>
  <span v-else ref="anchor" aria-hidden="true" class="hidden" />
</template>
