<script setup lang="ts">
import { Comment, Text, computed, h, ref, useAttrs, useId, useSlots } from 'vue';
import type { VNode } from 'vue';
import { RouterLink } from 'vue-router';
import type { RouteLocationRaw } from 'vue-router';
import { LoaderCircle } from '@lucide/vue';
import { buttonClasses } from './button-classes';
import type { ButtonSize, ButtonTone } from './button-classes';
import TextSwap from './TextSwap.vue';

/**
 * The site button. Disabled and loading use `aria-disabled`, so the button keeps focus, and they
 * swallow the click.
 */
defineOptions({ inheritAttrs: false });
const props = withDefaults(
  defineProps<{
    tone?: ButtonTone;
    size?: ButtonSize;
    /** Renders a RouterLink. */
    to?: RouteLocationRaw;
    /** Renders a plain link. */
    href?: string;
    type?: 'button' | 'submit' | 'reset';
    loading?: boolean;
    disabled?: boolean;
    block?: boolean;
    iconOnly?: boolean;
    /** Makes the button a toggle. */
    pressed?: boolean;
    /** Shown beside the disabled button and read as its description. */
    disabledReason?: string;
  }>(),
  {
    tone: 'secondary',
    size: 'md',
    to: undefined,
    href: undefined,
    type: 'button',
    pressed: undefined,
    disabledReason: undefined,
  },
);
const emit = defineEmits<{ click: [event: MouseEvent] }>();
const slots = useSlots();
const control = ref<HTMLElement | null>(null);
/** Refs reach the button itself even when a disabled reason wraps it. */
defineExpose({ focus: (options?: FocusOptions) => control.value?.focus(options) });

const inactive = computed(() => props.disabled || props.loading);
const reasonId = useId();
const reason = computed(() => (props.disabled ? props.disabledReason : undefined));
const attrs = useAttrs();
/** The caller's own `aria-describedby`, then the reason's id. */
const described = computed(
  () =>
    [attrs['aria-describedby'], reason.value ? reasonId : undefined].filter(Boolean).join(' ') ||
    undefined,
);
const classes = computed(() =>
  buttonClasses({
    tone: props.tone,
    size: props.size,
    block: props.block,
    iconOnly: props.iconOnly,
  }),
);

function press(event: MouseEvent, navigate?: (event: MouseEvent) => unknown) {
  if (inactive.value) {
    event.preventDefault();
    return;
  }
  emit('click', event);
  // RouterLink's navigate skips modified clicks and clicks a listener prevented.
  if (navigate) void navigate(event);
}

const spinner = () =>
  h(LoaderCircle, { 'aria-hidden': 'true', class: 'size-4 motion-safe:animate-spin' });
/**
 * The label: a lone text node swaps in place when it changes ("Nộp bài" to "Đang nộp…",
 * transitions.dev 04); a label with elements in it (a count, a mark) is rendered as it is.
 */
function label() {
  const nodes = (slots.default?.() ?? []).filter((node) => node.type !== Comment);
  const only = nodes.length === 1 ? nodes[0] : undefined;
  if (only && only.type === Text && typeof only.children === 'string' && only.children.trim())
    return h(TextSwap, { text: only.children });
  return nodes;
}
/** Icon (or the spinner while loading), then the label. */
const ButtonContent = () => [props.loading ? spinner() : slots.icon?.(), label()];
/**
 * A button that may get a reason is always wrapped, so toggling `disabled` never re-creates it and
 * focus stays.
 * Without `disabledReason`, `$el` is the button itself.
 */
const WithReason = (_props: object, { slots }: { slots: { default?: () => VNode[] } }) =>
  props.disabledReason === undefined
    ? slots.default?.()[0]
    : h('span', { class: 'inline-flex flex-wrap items-center gap-x-2 gap-y-1' }, [
        slots.default?.(),
        reason.value
          ? h('span', { id: reasonId, class: 'text-caption text-muted-foreground' }, reason.value)
          : null,
      ]);
</script>

<template>
  <WithReason>
    <RouterLink v-if="to !== undefined" v-slot="{ href: routeHref, navigate }" :to="to" custom>
      <a
        ref="control"
        :aria-pressed="pressed"
        v-bind="$attrs"
        :class="classes"
        :aria-disabled="inactive || undefined"
        :aria-busy="loading || undefined"
        :aria-describedby="described"
        :href="routeHref"
        @click="press($event, navigate)"
      >
        <ButtonContent />
      </a>
    </RouterLink>
    <a
      v-else-if="href !== undefined"
      ref="control"
      :aria-pressed="pressed"
      v-bind="$attrs"
      :class="classes"
      :aria-disabled="inactive || undefined"
      :aria-busy="loading || undefined"
      :aria-describedby="described"
      :href="href"
      @click="press"
    >
      <ButtonContent />
    </a>
    <button
      v-else
      ref="control"
      :aria-pressed="pressed"
      v-bind="$attrs"
      :class="classes"
      :aria-disabled="inactive || undefined"
      :aria-busy="loading || undefined"
      :aria-describedby="described"
      :type="type"
      @click="press"
    >
      <ButtonContent />
    </button>
  </WithReason>
</template>
