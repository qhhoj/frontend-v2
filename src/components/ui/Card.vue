<script setup lang="ts">
import { computed, useSlots } from 'vue';
import {
  CARD_INTERACTIVE,
  CARD_PADDING,
  CARD_VARIANTS,
  type CardPadding,
  type CardVariant,
} from './Card.variants';

const props = withDefaults(
  defineProps<{
    as?: string;
    variant?: CardVariant;
    padding?: CardPadding;
    title?: string;
    lead?: string;
    /** The whole card is a link or opens something: it lifts on hover. Default: on when `as="a"`. */
    interactive?: boolean;
  }>(),
  {
    as: 'section',
    variant: 'glass',
    padding: undefined,
    title: undefined,
    lead: undefined,
    interactive: undefined,
  },
);

defineOptions({ name: 'UiCard' });

const slots = useSlots();
const hasHeader = computed(() => Boolean(props.title || props.lead || slots.actions));
const cardClass = computed(() => [
  CARD_VARIANTS[props.variant],
  props.padding && CARD_PADDING[props.padding],
  (props.interactive ?? props.as === 'a') && CARD_INTERACTIVE,
]);
</script>

<template>
  <component :is="as" :class="cardClass">
    <header
      v-if="hasHeader"
      class="flex flex-wrap items-start justify-between gap-2"
      :class="variant === 'plain' ? 'mb-3' : 'mb-4'"
    >
      <div class="min-w-0">
        <h2 v-if="title" class="text-base leading-snug font-semibold">{{ title }}</h2>
        <p v-if="lead" class="mt-1 text-sm text-muted-foreground">{{ lead }}</p>
      </div>
      <div v-if="$slots.actions" class="flex flex-wrap items-center gap-2">
        <slot name="actions" />
      </div>
    </header>
    <slot />
  </component>
</template>
