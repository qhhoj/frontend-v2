<script setup lang="ts">
import BitSprite from '@/components/BitSprite.vue';
import { LOADING_BIT_SIZE, LOADING_PIXEL } from '@/mascot/bit-walk';
import type { BitLook } from '@/mascot/bit-sprite';

/**
 * One Bit of a swarm. The swarm moves the box with `useBitPlacement`, and the inner element flips
 * to face the walking direction.
 */
defineProps<{ look: BitLook; step?: boolean }>();
</script>

<template>
  <div
    :data-headgear="look.headgear"
    class="absolute will-change-transform"
    :style="{
      '--bit-px': `${LOADING_PIXEL}px`,
      width: `${LOADING_BIT_SIZE}px`,
      height: `${LOADING_BIT_SIZE}px`,
    }"
  >
    <div>
      <BitSprite :look="look" :step="step" />
    </div>
    <slot />
  </div>
</template>
