<!-- eslint-disable vue/multi-word-component-names -- the kit names primitives by role. -->
<script setup lang="ts">
import { Ellipsis } from '@lucide/vue';
import IconButton from './IconButton.vue';
import Menu from './Menu.vue';
import type { MenuEntry } from './Menu.vue';

export type RowMenuItem = MenuEntry;

/**
 * The "⋯" menu of a row or header. Admin lists build the items with `standardRowMenu`, which keeps
 * the order and words the same.
 */
defineProps<{ items: MenuEntry[]; label: string }>();
</script>

<template>
  <Menu :items="items" :label="label">
    <template #trigger>
      <IconButton :label="label" size="sm">
        <Ellipsis aria-hidden="true" />
      </IconButton>
    </template>
  </Menu>
</template>
