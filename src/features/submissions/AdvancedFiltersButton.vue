<script setup lang="ts">
import { SlidersHorizontal } from 'lucide-vue-next';
import AppButton from '@/components/ui/AppButton.vue';
import Chip from '@/components/ui/Chip.vue';

/**
 * "Bộ lọc": opens the panel `panelId`; `count` is how many filters only the panel shows (the language included).
 */
defineProps<{ open: boolean; count: number; panelId: string }>();
defineEmits<{ toggle: [] }>();
</script>

<template>
  <AppButton
    data-testid="advanced-filters"
    class="shrink-0 max-sm:px-3.5"
    :aria-expanded="open"
    :aria-controls="panelId"
    @click="$emit('toggle')"
  >
    <template #icon><SlidersHorizontal class="size-4" aria-hidden="true" /></template>
    {{ $t('submissions.quick.filters') }}
    <Chip v-if="count" size="sm" class="font-mono tabular-nums">{{ count }}</Chip>
  </AppButton>
</template>
