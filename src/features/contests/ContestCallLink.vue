<script setup lang="ts">
import AppButton from '@/components/ui/AppButton.vue';

defineProps<{
  contestKey: string;
  contestName: string;
  labelKey: string;
  isPrimary: boolean;
  /** The small button inside a table or phone row, placed above the row's whole-row link. */
  compact?: boolean;
}>();
</script>

<template>
  <AppButton
    :to="{ name: 'contest', params: { key: contestKey } }"
    :tone="isPrimary ? 'primary' : 'secondary'"
    :size="compact ? 'sm' : 'md'"
    :class="['justify-center whitespace-nowrap', compact ? 'relative' : 'min-w-52']"
    >{{ $t(labelKey) }}<span class="sr-only">: {{ contestName }}</span></AppButton
  >
</template>
