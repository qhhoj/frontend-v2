<script setup lang="ts">
/**
 * A record page's main column and `#aside` rail, one column below `lg`. Lists, forms, boards and
 * reading pages do not use it.
 */
withDefaults(
  defineProps<{
    /** The accessible name of the rail. */
    asideLabel?: string;
    /** Puts the rail above the main column on a narrow screen, so the action card is in reach. */
    asideFirstBelowLg?: boolean;
  }>(),
  {
    asideLabel: undefined,
    asideFirstBelowLg: true,
  },
);
defineSlots<{ default?: () => unknown; aside?: () => unknown }>();
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[minmax(0,1fr)_var(--qh-sidebar-width)] lg:items-start">
    <div
      class="flex min-w-0 flex-col gap-6"
      :class="asideFirstBelowLg ? 'order-2 lg:order-none' : ''"
    >
      <slot />
    </div>
    <aside
      v-if="$slots.aside"
      :aria-label="asideLabel ?? $t('common.aside')"
      class="flex min-w-0 flex-col gap-6"
      :class="asideFirstBelowLg ? 'order-1 lg:order-none' : ''"
    >
      <slot name="aside" />
    </aside>
  </div>
</template>
