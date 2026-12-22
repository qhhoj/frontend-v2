<script setup lang="ts">
import { computed } from 'vue';
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
} from '@/components/shadcn/empty';
import { staggerOnMount } from '@/lib/use-stagger';
import ShortLinkNotFoundHint from '@/components/ShortLinkNotFoundHint.vue';
import StateBit from '@/components/StateBit.vue';
import { STATE_BITS } from '@/mascot/state-bits';
import type { StateKind } from '@/mascot/state-bits';

/**
 * A page-sized state, shadcn's Empty (empty, error, 401, 403, 404, success, sent): Bit, a heading,
 * a line, then the actions (default slot).
 */
const props = withDefaults(
  defineProps<{ kind: StateKind; title: string; body?: string; isPageHeading?: boolean }>(),
  { body: undefined, isPageHeading: false },
);
/** transitions.dev 18: Bit, the heading, the line and the actions rise in order on mount. */
const stagger = staggerOnMount();
const ALERT_KINDS: StateKind[] = ['error', 'signIn', 'forbidden'];
const bit = computed(() => STATE_BITS[props.kind]);
const isAlert = computed(() => ALERT_KINDS.includes(props.kind));
</script>

<template>
  <Empty
    data-testid="state-panel"
    :data-state="kind"
    :role="isAlert ? 'alert' : undefined"
    class="flex-none gap-3 px-6 py-10"
    :class="stagger && 't-stagger'"
  >
    <EmptyMedia class="mb-0">
      <StateBit :variant="bit.variant" :label="$t(bit.labelKey)" />
    </EmptyMedia>
    <EmptyHeader class="max-w-none gap-3">
      <!-- A real heading (EmptyTitle is a div). -->
      <component
        :is="isPageHeading ? 'h1' : 'h2'"
        :class="isPageHeading ? 'page-title' : 'section-title'"
        class="text-foreground"
      >
        {{ title }}
      </component>
      <EmptyDescription v-if="body" class="max-w-md text-base">{{ body }}</EmptyDescription>
    </EmptyHeader>
    <ShortLinkNotFoundHint v-if="kind === 'notFound'" />
    <EmptyContent
      v-if="$slots.default"
      class="max-w-none flex-row flex-wrap justify-center gap-2.5"
    >
      <slot />
    </EmptyContent>
  </Empty>
</template>
