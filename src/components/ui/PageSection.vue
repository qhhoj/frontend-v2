<script setup lang="ts">
import { useId } from 'vue';
import Chip from './Chip.vue';

/**
 * A titled block of a page whose rows have no card of their own (a card takes `Card title` + `#actions` instead): the h2 at
 * the section step (`section-title`), an optional `count` chip after it, `#actions` on the right (one `SeeAllLink` or one
 * button), then the content with a 16 px gap. The section is named by its title for assistive tech.
 */
defineProps<{ title: string; count?: number | string }>();
defineSlots<{ default?: () => unknown; actions?: () => unknown }>();
const titleId = useId();
</script>

<template>
  <section :aria-labelledby="titleId" class="flex min-w-0 flex-col gap-4">
    <header class="flex min-h-(--qh-control) items-center justify-between gap-3">
      <div class="flex min-w-0 items-center gap-2">
        <h2 :id="titleId" class="section-title min-w-0">{{ title }}</h2>
        <Chip v-if="count != null" size="sm">{{ count }}</Chip>
      </div>
      <div v-if="$slots.actions" class="flex shrink-0 items-center gap-2">
        <slot name="actions" />
      </div>
    </header>
    <slot />
  </section>
</template>
