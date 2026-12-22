<script setup lang="ts">
import { computed } from 'vue';
import BitSprite from '@/components/BitSprite.vue';
import type { BitLook } from '@/mascot/bit-sprite';
import { usePeriodicBlink } from '@/mascot/use-periodic-blink';

/**
 * Bit in a fixed square box, so a blink never shifts the layout. The caller sets the pixel size
 * with `--bit-px`.
 */
const props = defineProps<{
  look: BitLook;
  /** Makes the sprite a named image; without it the sprite is hidden from assistive tech. */
  label?: string;
  /** Eyes shut for good (asleep, sad). */
  closedEyes?: boolean;
  /** Eyes open, closing for a moment every few seconds. */
  blinks?: boolean;
}>();
const periodicBlink = usePeriodicBlink(() => Boolean(props.blinks));
const eyesShut = computed(() => props.closedEyes || (props.blinks && periodicBlink.value));
</script>

<template>
  <div
    :role="label ? 'img' : undefined"
    :aria-label="label"
    :aria-hidden="label ? undefined : 'true'"
    class="shrink-0"
    style="width: calc(var(--bit-px, 4px) * 16); height: calc(var(--bit-px, 4px) * 16)"
  >
    <BitSprite :look="look" :blinking="eyesShut" />
  </div>
</template>
