<script setup lang="ts">
import { computed } from 'vue';
import AppButton from '@/components/ui/AppButton.vue';
import { formatNumber } from '@/lib/format';
import { useLocaleStore } from '@/stores/locale.store';
import AdvancedFiltersButton from './AdvancedFiltersButton.vue';
import { isQuickFilterOn, quickFilterPatch } from './quick-filters';
import type { QuickFilter } from './quick-filters';
import type { SubmissionFilters } from './use-submission-filters';

/**
 * The chips above the list: Của tôi (signed-in viewers), AC, Lỗi, Đang chấm, and the button that opens the filters
 * ("Bộ lọc", which also holds the language). Every chip only edits `filters`, so the URL stays the one source of truth. On a phone the row scrolls sideways.
 */
const props = defineProps<{
  filters: SubmissionFilters;
  /** The signed-in viewer's username; null hides "Của tôi". */
  username: string | null;
  /** Submissions queued or being judged now, shown on "Đang chấm". */
  gradingCount: number | undefined;
  advancedOpen: boolean;
  /** Filters set only in the advanced panel, counted on its button. */
  advancedCount: number;
  panelId: string;
}>();
const emit = defineEmits<{
  update: [patch: Partial<SubmissionFilters>];
  toggleAdvanced: [];
}>();
const locale = useLocaleStore();
const chips = computed(() =>
  (['mine', 'accepted', 'errors', 'grading'] as const satisfies readonly QuickFilter[]).filter(
    (chip) => chip !== 'mine' || props.username !== null,
  ),
);
const isOn = (chip: QuickFilter) => isQuickFilterOn(props.filters, chip, props.username);
const toggle = (chip: QuickFilter) =>
  emit('update', quickFilterPatch(props.filters, chip, props.username));
</script>

<template>
  <div
    role="search"
    :aria-label="$t('submissions.rail.title')"
    class="flex items-center gap-2 max-sm:-mx-4 max-sm:overflow-x-auto max-sm:px-4 max-sm:pb-1 sm:flex-wrap"
  >
    <AppButton
      v-for="chip in chips"
      :key="chip"
      class="shrink-0 whitespace-nowrap max-sm:px-3.5"
      :data-quick-filter="chip"
      :pressed="isOn(chip)"
      @click="toggle(chip)"
    >
      {{ $t(`submissions.quick.${chip}`) }}
      <span
        v-if="chip === 'grading' && gradingCount"
        class="font-mono text-caption leading-4 tabular-nums opacity-80"
        >{{ formatNumber(gradingCount, locale.locale) }}</span
      >
    </AppButton>
    <AdvancedFiltersButton
      :open="advancedOpen"
      :count="advancedCount"
      :panel-id="panelId"
      @toggle="emit('toggleAdvanced')"
    />
  </div>
</template>
