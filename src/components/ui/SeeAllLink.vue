<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router';
import { buttonClasses } from './button-classes';

/** The "see all" link in the right side of a card header. */
defineProps<{ to: RouteLocationRaw }>();
const LINK = buttonClasses({ tone: 'link' });
</script>

<template>
  <RouterLink :to="to" class="t-learn" :class="LINK">
    <slot />
    <span class="t-learn-chevron" aria-hidden="true">
      <svg
        viewBox="0 0 16 16"
        class="size-4"
        fill="none"
        stroke="currentColor"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path class="t-learn-arm t-learn-arm-top" d="M6 4L10 8" />
        <path class="t-learn-arm t-learn-arm-bot" d="M10 8L6 12" />
      </svg>
    </span>
  </RouterLink>
</template>
