<script setup lang="ts">
/**
 * A pulsing placeholder with shadcn's Skeleton look (a flat block, the transitions.dev 14 pulse, `t-skel-pulse`, which stops under reduced
 * motion) in `--qh-skeleton`, the theme's own grey (shadcn's `bg-muted` would vanish on a muted tile). Set its width (and height) with classes. A span, not shadcn's `div`, because `text` mode sits inside spans, paragraphs and cells.
 * `round` and `pill` pick the shape; never pass a radius class (utility order, not class order, decides the winner).
 * `text` makes it exactly 1em tall and inline, so inside an element that carries the real text classes
 * (font size, line height) the row is as tall as the loaded one.
 */
defineProps<{ text?: boolean; round?: boolean; pill?: boolean }>();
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
