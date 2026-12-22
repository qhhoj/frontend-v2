<script setup lang="ts">
import { X } from '@lucide/vue';
import AppButton from './AppButton.vue';

/** Shown only while rows are selected. The bulk actions go in the default slot. */
withDefaults(
  defineProps<{
    count: number;
    label?: string;
    /** Stays at the top of the page while it scrolls. */
    sticky?: boolean;
  }>(),
  {
    label: undefined,
    sticky: false,
  },
);
defineEmits<{ clear: [] }>();
defineOptions({ name: 'UiBulkBar' });
</script>

<template>
  <div
    v-if="count > 0"
    role="group"
    :aria-label="label ?? $t('common.table.bulkLabel')"
    class="flex flex-wrap items-center gap-x-3 gap-y-2 bg-muted px-3 py-2"
    :class="
      sticky
        ? 'sticky top-0 z-10 rounded-row border border-border-strong'
        : 'border-b border-border'
    "
  >
    <span class="text-sm font-semibold" aria-live="polite">
      {{ $t('common.table.selected', count) }}
    </span>
    <AppButton tone="ghost" size="sm" @click="$emit('clear')">
      <template #icon><X aria-hidden="true" class="size-4" /></template>
      {{ $t('common.clearSelection') }}
    </AppButton>
    <div class="ml-auto flex flex-wrap items-center gap-2"><slot /></div>
  </div>
</template>
