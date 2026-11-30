<script setup lang="ts">
import { computed } from 'vue';
import type { CatalogItem } from '@/api/types/problems';
import ToolbarSelect from '@/components/ToolbarSelect.vue';
import AppButton from '@/components/ui/AppButton.vue';
import { translate } from '@/i18n';
import ProblemPointsPicker from './ProblemPointsPicker.vue';
import ProblemTypePicker from './ProblemTypePicker.vue';
import type { ProblemFilters } from './use-problem-filters';

/** The problem list's filters besides search, the solved choice and sort: the body of the "Bộ lọc" panel. */
const props = defineProps<{
  filters: ProblemFilters;
  types: CatalogItem[];
  groups: CatalogItem[];
}>();
const emit = defineEmits<{ update: [patch: Partial<ProblemFilters>] }>();

const groupOptions = computed(() => [
  { value: '', label: translate('problems.groupAll') },
  ...props.groups.map((group) => ({ value: group.id, label: group.fullName })),
]);
</script>

<template>
  <ToolbarSelect
    :label="$t('problems.group')"
    :model-value="filters.groupId ?? ''"
    :options="groupOptions"
    :active="filters.groupId !== null"
    @update:model-value="emit('update', { groupId: $event || null })"
  />
  <ProblemTypePicker
    :types="types"
    :selected="filters.typeIds"
    @change="emit('update', { typeIds: $event })"
  />
  <ProblemPointsPicker
    :min="filters.pointsMin"
    :max="filters.pointsMax"
    @change="emit('update', $event)"
  />
  <AppButton
    :pressed="filters.hasEditorial"
    @click="emit('update', { hasEditorial: !filters.hasEditorial })"
  >
    {{ $t('problems.hasEditorial') }}
  </AppButton>
</template>
