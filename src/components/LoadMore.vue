<script setup lang="ts">
import AppButton from '@/components/ui/AppButton.vue';

/**
 * For a thread read from top to bottom. A list that people scan or come back to uses
 * `NumberedPager`.
 */
withDefaults(defineProps<{ hasMore: boolean; pending?: boolean; label?: string }>(), {
  pending: false,
  label: undefined,
});
const emit = defineEmits<{ more: [] }>();
</script>

<template>
  <div v-if="hasMore" class="flex justify-center">
    <AppButton :loading="pending" :aria-busy="pending" @click="emit('more')">
      {{ label ?? $t('pager.loadMore') }}
    </AppButton>
  </div>
</template>
