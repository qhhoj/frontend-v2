<script setup lang="ts">
/**
 * A record page's two columns: the main column (default slot) and a rail (`#aside`, at most three cards: the action card,
 * facts, links) of `--qh-sidebar-width` from `lg`. Below `lg` it is one column and the rail comes first
 * (`asideFirstBelowLg`, the default: the action card must be in reach), or last when the flag is off. Lists, forms,
 * boards and reading pages do not use it. `asideLabel` names the rail for assistive tech (default "Thông tin thêm").
 * Both columns are flex columns with the page's 24 px gap; `min-w-0` lets a table or code block scroll inside its column.
 */
withDefaults(defineProps<{ asideLabel?: string; asideFirstBelowLg?: boolean }>(), {
  asideLabel: undefined,
  asideFirstBelowLg: true,
});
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
