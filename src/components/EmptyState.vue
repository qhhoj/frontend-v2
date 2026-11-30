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

/**
 * The one "nothing here" block of every list (shadcn's Empty): Bit asleep in a nightcap above the message (default slot), then its next
 * step (`action` slot).
 * `compact` is the small one inside a card: the same 48 px Bit as InlineBit, decorative because the message beside it already
 * says the list is empty. `kind` picks that small Bit (asleep by default; `security` for the security page's key list). The full
 * block carries a label since it stands alone, and always sleeps.
 */
withDefaults(defineProps<{ compact?: boolean; kind?: BitMood | BitKind }>(), {
  compact: false,
  kind: 'asleep',
});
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
