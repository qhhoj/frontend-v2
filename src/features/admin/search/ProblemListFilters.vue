<script setup lang="ts">
import { problemTypeLabel } from '@/features/problems/problem-type-label';
import { computed, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import type { RouteLocationRaw } from 'vue-router';
import { useRoute } from 'vue-router';
import type { ProblemEditingMeta } from '@/api/types/problem-editing';
import FormField from '@/components/ui/FormField.vue';
import SelectField from '@/components/ui/SelectField.vue';
import AdminField from '../ui/AdminField.vue';
import AdminFilterTabs from '../ui/AdminFilterTabs.vue';
import type { AdminFilterTab } from '../ui/AdminFilterTabs.vue';
import { INPUT } from '../ui/controls';
import AdminFilterBar from '../ui/table/AdminFilterBar.vue';
import type { ActiveFilter } from '../ui/table/AdminFilterBar.vue';
import { filterQueryOf, PROBLEM_STATUS_FILTERS } from './problem-list-filters';
import type { FilterPatch, ProblemListFilters, ProblemStatusFilter } from './problem-list-filters';

/**
 * The staff problem list's filter row: search (with the exact-code "Mở" row), the status segments, and the "Bộ lọc" panel
 * with group, type and author. Every change lands in the address; active panel filters show as removable chips.
 */
const props = defineProps<{
  filters: ProblemListFilters;
  meta: ProblemEditingMeta | undefined;
  authorError: string;
  resultText?: string;
  exact: { label: string; to: RouteLocationRaw } | null;
}>();
const emit = defineEmits<{ change: [patch: FilterPatch] }>();
const route = useRoute();
const { t } = useI18n();

const search = computed({
  get: () => props.filters.q,
  set: (text: string) => emit('change', { q: text.trim() }),
});
/** The bar offers three statuses; the review queue and the unfinished list sit in the panel. */
const BAR_STATUSES = ['all', 'public', 'private'] as const;
const isPanelStatus = (status: string) => !(BAR_STATUSES as readonly string[]).includes(status);
const statusTabs = computed<AdminFilterTab[]>(() =>
  BAR_STATUSES.map((status) => ({
    key: status,
    label: t(`admin.problemList.status.${status}`),
    to: { query: filterQueryOf(route.query, { status }) },
  })),
);

const authorText = ref(props.filters.author);
watch(
  () => props.filters.author,
  (author) => (authorText.value = author),
);
const commitAuthor = () => {
  const author = authorText.value.trim();
  if (author !== props.filters.author) emit('change', { author });
};
const selectValue = (event: Event) => (event.target as HTMLSelectElement).value;

const nameOf = (items: { id: string; fullName: string }[] | undefined, id: string) =>
  items?.find((item) => item.id === id)?.fullName ?? id;
const typeNameOf = (id: string) => {
  const type = props.meta?.types.find((item) => item.id === id);
  return type ? problemTypeLabel(type) : id;
};
const chips = computed<ActiveFilter[]>(() => {
  const { groupId, typeId, author, status } = props.filters;
  return [
    isPanelStatus(status) && {
      key: 'status',
      label: t('admin.problemList.chips.status', { name: t(`admin.problemList.status.${status}`) }),
    },
    groupId && {
      key: 'groupId',
      label: t('admin.problemList.chips.group', { name: nameOf(props.meta?.groups, groupId) }),
    },
    typeId && {
      key: 'typeId',
      label: t('admin.problemList.chips.type', { name: typeNameOf(typeId) }),
    },
    author && { key: 'author', label: t('admin.problemList.chips.author', { name: author }) },
  ].filter((chip): chip is ActiveFilter => Boolean(chip));
});
const remove = (key: string) => emit('change', { [key]: key === 'status' ? 'all' : '' });
const clearAll = () =>
  emit('change', {
    groupId: '',
    typeId: '',
    author: '',
    ...(isPanelStatus(props.filters.status) && { status: 'all' as const }),
  });
</script>

<template>
  <AdminFilterBar
    v-model:search="search"
    class="w-full"
    :search-label="$t('admin.problemList.searchLabel')"
    :result-text="resultText"
    :exact="exact"
    :chips="chips"
    :filter-count="chips.length"
    @remove="remove"
    @clear-all="clearAll"
  >
    <template #view>
      <AdminFilterTabs
        :tabs="statusTabs"
        :current="filters.status"
        :label="$t('admin.problemList.statusLabel')"
      />
    </template>
    <template #filters>
      <FormField input-id="problem-filter-status" :label="$t('admin.problemList.statusLabel')">
        <SelectField
          :model-value="filters.status"
          @update:model-value="(value) => emit('change', { status: value as ProblemStatusFilter })"
        >
          <option v-for="status in PROBLEM_STATUS_FILTERS" :key="status" :value="status">
            {{ $t(`admin.problemList.status.${status}`) }}
          </option>
        </SelectField>
      </FormField>
      <AdminField
        v-slot="{ id }"
        input-id="problem-filter-group"
        :label="$t('admin.problemList.group')"
      >
        <select
          :id="id"
          :class="INPUT"
          :value="filters.groupId"
          @change="emit('change', { groupId: selectValue($event) })"
        >
          <option value="">{{ $t('admin.problemList.anyGroup') }}</option>
          <option v-for="group in meta?.groups ?? []" :key="group.id" :value="group.id">
            {{ group.fullName }}
          </option>
        </select>
      </AdminField>
      <AdminField
        v-slot="{ id }"
        input-id="problem-filter-type"
        :label="$t('admin.problemList.type')"
      >
        <select
          :id="id"
          :class="INPUT"
          :value="filters.typeId"
          @change="emit('change', { typeId: selectValue($event) })"
        >
          <option value="">{{ $t('admin.problemList.anyType') }}</option>
          <option v-for="type in meta?.types ?? []" :key="type.id" :value="type.id">
            {{ problemTypeLabel(type) }}
          </option>
        </select>
      </AdminField>
      <AdminField
        v-slot="{ id, describedBy }"
        input-id="problem-filter-author"
        :label="$t('admin.problemList.author')"
        :error="authorError || undefined"
      >
        <input
          :id="id"
          v-model="authorText"
          type="text"
          autocomplete="off"
          spellcheck="false"
          :placeholder="$t('admin.problemList.authorPlaceholder')"
          :class="INPUT"
          :aria-describedby="describedBy"
          :aria-invalid="authorError ? 'true' : undefined"
          @keydown.enter.prevent="commitAuthor"
          @blur="commitAuthor"
        />
      </AdminField>
    </template>
  </AdminFilterBar>
</template>
