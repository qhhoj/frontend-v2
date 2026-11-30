<script setup lang="ts">
import { SlidersHorizontal } from 'lucide-vue-next';
import { computed, ref, useId, watch } from 'vue';
import { useRouter } from 'vue-router';
import { isProblemSort } from '@/api/types/problems';
import { translate } from '@/i18n';
import type { CatalogItem } from '@/api/types/problems';
import AppButton from '@/components/ui/AppButton.vue';
import Chip from '@/components/ui/Chip.vue';
import SegmentedControl from '@/components/ui/SegmentedControl.vue';
import { useDebouncedText } from '@/lib/use-debounced-text';
import ProblemFilterControls from './ProblemFilterControls.vue';
import RandomProblemButton from './RandomProblemButton.vue';
import SearchInput from '@/components/ui/SearchInput.vue';
import ToolbarSelect from '@/components/ToolbarSelect.vue';
import { DEFAULT_SORT, sortOptions } from './problem-sort-options';
import { listedCode, problemSearchIntent } from './problem-search-input';
import { panelFilterCount } from './use-problem-filters';
import type { ProblemFilters } from './use-problem-filters';

const props = withDefaults(
  defineProps<{
    filters: ProblemFilters;
    types: CatalogItem[];
    groups: CatalogItem[];
    /** "Ẩn bài đã giải" means nothing without a signed-in viewer. */
    signedIn: boolean;
    /** Codes of the problems the list shows now: Enter opens the one that equals the typed code. */
    listedCodes?: readonly string[];
  }>(),
  { listedCodes: () => [] },
);
const emit = defineEmits<{ update: [patch: Partial<ProblemFilters>] }>();

const searchText = useDebouncedText(
  () => props.filters.search,
  (search) => emit('update', { search }),
);
const router = useRouter();
const IME_KEY_CODE = 229;
/** A code Enter asked for before the list had it: opened when the list for that search arrives. */
let awaitedCode: string | null = null;
const openProblem = (code: string) => {
  awaitedCode = null;
  void router.push({ name: 'problem', params: { code } });
};
const openAwaited = () => {
  const code = awaitedCode === null ? null : listedCode(props.listedCodes, awaitedCode);
  if (code !== null && props.filters.search === awaitedCode) openProblem(code);
};
/** The list for the awaited search arrived without that code: the wish ends, so a later list never opens it. */
const settleAwaited = () => {
  openAwaited();
  if (props.filters.search === awaitedCode) awaitedCode = null;
};
watch(() => props.listedCodes, settleAwaited);
/** Any other change of the query drops the wish too. */
watch(
  () => props.filters.search,
  (search) => {
    if (search !== awaitedCode) awaitedCode = null;
  },
);
/** Enter opens a pasted problem link, or the problem whose code was typed in full; any other text stays a search. */
function openExact(event: KeyboardEvent) {
  // An Enter that confirms an IME candidate (Vietnamese Telex, VNI) is not a submit.
  if (event.isComposing || event.keyCode === IME_KEY_CODE) return;
  event.preventDefault();
  const { code, isLink } = problemSearchIntent(searchText.value);
  if (code === '') return;
  const listed = listedCode(props.listedCodes, code);
  if (isLink || listed !== null) return openProblem(listed ?? code);
  if (props.filters.search === code) return;
  searchText.commitNow(code);
  awaitedCode = code;
}
const setSort = (value: string) =>
  emit('update', { sort: value !== DEFAULT_SORT && isProblemSort(value) ? value : null });

/** The one status choice stays on the bar; every other filter, and the order, wait behind "Bộ lọc". */
const solvedOptions = computed(() => [
  { value: 'all', label: translate('problems.showAll') },
  { value: 'unsolved', label: translate('problems.showUnsolved') },
]);
const setSolved = (value: string) => emit('update', { hideSolved: value === 'unsolved' });
const isPanelOpen = ref(false);
const panelId = useId();
const panelCount = computed(() => panelFilterCount(props.filters));
</script>

<template>
  <div class="flex flex-col gap-2">
    <div class="flex flex-wrap items-center gap-2" role="search">
      <SearchInput
        v-model="searchText"
        :label="$t('problems.searchLabel')"
        :placeholder="$t('problems.search')"
        class="min-w-0 flex-1 basis-56"
        @keydown.enter="openExact"
      />
      <SegmentedControl
        v-if="signedIn"
        :label="$t('problems.solvedFilter')"
        :options="solvedOptions"
        :model-value="filters.hideSolved ? 'unsolved' : 'all'"
        class="whitespace-nowrap"
        @update:model-value="setSolved"
      />
      <AppButton
        data-testid="problem-filter-panel-toggle"
        :aria-expanded="isPanelOpen"
        :aria-controls="panelId"
        @click="isPanelOpen = !isPanelOpen"
      >
        <template #icon><SlidersHorizontal class="size-4" aria-hidden="true" /></template>
        {{ $t('problems.filterPanel') }}
        <Chip v-if="panelCount" size="sm" class="font-mono tabular-nums">{{ panelCount }}</Chip>
      </AppButton>
      <RandomProblemButton :filters="filters" />
    </div>
    <div
      v-show="isPanelOpen"
      :id="panelId"
      class="flex flex-wrap items-center gap-2 rounded-card border border-border bg-card p-4"
    >
      <ProblemFilterControls
        :filters="filters"
        :types="types"
        :groups="groups"
        @update="emit('update', $event)"
      />
      <!-- Desktop also sorts by the column headers; compact rows have none, so the order is chosen here. -->
      <ToolbarSelect
        :label="$t('problems.sort')"
        :model-value="filters.sort ?? DEFAULT_SORT"
        :options="sortOptions()"
        :active="filters.sort !== null"
        @update:model-value="setSort"
      />
    </div>
  </div>
</template>
