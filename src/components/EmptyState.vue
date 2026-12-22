<script setup lang="ts">
import BitMascot from '@/components/BitMascot.vue';
import InlineBit from '@/components/InlineBit.vue';
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
} from '@/components/shadcn/empty';
import { staggerOnMount } from '@/lib/use-stagger';
import type { BitKind } from '@/mascot/bit-frames';
import type { BitMood } from '@/mascot/bit-moods';
import { PLACEMENT_LOOKS } from '@/mascot/bit-sprite';

/** The "nothing here" block of a list: the message in the default slot, then the `action` slot. */
withDefaults(
  defineProps<{
    /** The small form inside a card, with a decorative Bit. */
    compact?: boolean;
    /** The small Bit of the compact form; the full block always shows the sleeping one. */
    kind?: BitMood | BitKind;
  }>(),
  {
    compact: false,
    kind: 'asleep',
  },
);
/** transitions.dev 18: Bit, the message and the action rise in order on mount. */
const stagger = staggerOnMount();
</script>

<template>
  <Empty
    class="flex-none gap-2 text-muted-foreground"
    :class="[compact ? 'p-3' : 'px-6 py-8', stagger && 't-stagger']"
  >
    <EmptyMedia>
      <InlineBit v-if="compact" :kind="kind" />
      <BitMascot
        v-else
        :look="PLACEMENT_LOOKS.emptyList"
        :label="$t('bit.asleep')"
        closed-eyes
        class="[--bit-px:4px] sm:[--bit-px:5px]"
      />
    </EmptyMedia>
    <EmptyHeader class="max-w-none">
      <EmptyDescription><slot /></EmptyDescription>
    </EmptyHeader>
    <EmptyContent v-if="$slots.action" class="max-w-none"><slot name="action" /></EmptyContent>
  </Empty>
</template>
