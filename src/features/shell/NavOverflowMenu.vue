<script setup lang="ts">
import { ChevronDown } from '@lucide/vue';
import { computed } from 'vue';
import Menu from '@/components/ui/Menu.vue';
import type { MenuEntry } from '@/components/ui/Menu.vue';
import { NAV_ITEM_CLASS } from './nav-overflow';

/**
 * A plain button, not an `AppButton`, because it must keep the nav item's shape that `AppNav`
 * measures.
 */
const props = defineProps<{ items: Array<{ path: string; label: string }> }>();
const model = computed<MenuEntry[]>(() =>
  props.items.map((item) => ({ label: item.label, to: item.path })),
);
</script>

<template>
  <Menu :items="model" :label="$t('nav.more')">
    <template #trigger="{ open, setOpener }">
      <button
        :ref="(el) => setOpener(el as HTMLElement | null)"
        type="button"
        data-testid="nav-more"
        :class="[NAV_ITEM_CLASS, 'gap-1 text-muted-foreground hover:text-foreground']"
        aria-haspopup="menu"
        :aria-expanded="open"
      >
        {{ $t('nav.more') }}
        <ChevronDown aria-hidden="true" class="size-4" />
      </button>
    </template>
  </Menu>
</template>
