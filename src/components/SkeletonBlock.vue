<script setup lang="ts">
/**
 * Set the size with classes. Pick the shape with `round` or `pill`, never with a radius class,
 * which may lose to the built-in one.
 */
defineProps<{
  /** Exactly 1em tall and inline: put it inside an element with the real text classes. */
  text?: boolean;
  round?: boolean;
  pill?: boolean;
}>();
</script>

<template>
  <span
    aria-hidden="true"
    data-skeleton
    data-slot="skeleton"
    class="t-skel-pulse bg-skeleton"
    :class="[
      text ? 'inline-block h-[1em] align-middle' : 'block',
      round ? 'rounded-full' : pill ? 'rounded-pill' : 'rounded-skeleton',
    ]"
  />
</template>
