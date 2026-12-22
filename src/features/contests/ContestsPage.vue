<script setup lang="ts">
import Checkbox from '@/components/ui/Checkbox.vue';
import FilterBar from '@/components/ui/FilterBar.vue';
import Notice from '@/components/ui/Notice.vue';
import PageHeader from '@/components/ui/PageHeader.vue';
import SegmentedControl from '@/components/ui/SegmentedControl.vue';
import CreateShortcut from '@/features/admin/creation/CreateShortcut.vue';
import { computed } from 'vue';
import { translate } from '@/i18n';
import type { ContestPhase } from '@/api/types/contests';
import { useContestTagsQuery } from './contest-extras.queries';
import ContestGroup from './ContestGroup.vue';
import ContestTagFilter from './ContestTagFilter.vue';
import { catalogueBySlug, tagFilterState } from './tag-chips';
import { PHASE_ORDER, useContestListFilters } from './use-contest-list-filters';

const { filters, update } = useContestListFilters();
const search = computed({
  get: () => filters.value.search,
  set: (text: string) => update({ search: text }),
});
const shownPhases = computed(() => (filters.value.phase ? [filters.value.phase] : PHASE_ORDER));
/** One status choice: every group, or one group on its own (paged). */
const phaseOptions = computed(() => [
  { value: 'all', label: translate('contests.list.allPhases') },
  ...PHASE_ORDER.map((phase) => ({ value: phase, label: translate(`contests.phase.${phase}`) })),
]);
const phaseChoice = computed({
  get: () => filters.value.phase ?? 'all',
  set: (choice: string) => update({ phase: choice === 'all' ? null : (choice as ContestPhase) }),
});
const isRatedOnly = computed({
  get: () => filters.value.isRatedOnly,
  set: (on: boolean) => update({ isRatedOnly: on }),
});
const {
  data: tags,
  isPending: isTagsPending,
  isLoadingError: hasTagsFailed,
} = useContestTagsQuery();
const catalogue = computed(() => (tags.value ? catalogueBySlug(tags.value) : undefined));
const tagState = computed(() => tagFilterState(filters.value.tag, catalogue.value));
/** An unknown tag is not sent: the groups list every contest and the row says why. */
const listFilters = computed(() =>
  tagState.value === 'unknown' ? { ...filters.value, tag: null } : filters.value,
);
const tagName = computed(() => {
  const slug = listFilters.value.tag;
  return slug === null ? null : (catalogue.value?.get(slug)?.name ?? slug);
});
/** The filters behind "Bộ lọc" show as removable chips; the search box and the status choice show themselves. */
const chips = computed(() => [
  ...(filters.value.isRatedOnly
    ? [{ key: 'rated', label: translate('contests.list.ratedOnly') }]
    : []),
  ...(filters.value.tag ? [{ key: 'tag', label: tagName.value ?? filters.value.tag }] : []),
]);
const removeChip = (key: string) =>
  update(key === 'rated' ? { isRatedOnly: false } : { tag: null });
const clearAll = () => update({ isRatedOnly: false, tag: null });
</script>

<template>
  <div class="page-column">
    <PageHeader :title="$t('contests.title')">
      <template #actions><CreateShortcut kind="contest" /></template>
    </PageHeader>
    <FilterBar
      v-model:search="search"
      :search-label="$t('contests.list.search')"
      :filter-count="chips.length"
      :chips="chips"
      @remove="removeChip"
      @clear-all="clearAll"
    >
      <template #view>
        <SegmentedControl
          v-model="phaseChoice"
          :label="$t('contests.title')"
          :options="phaseOptions"
          size="sm"
        />
      </template>
      <template #filters>
        <Checkbox v-model="isRatedOnly" :label="$t('contests.list.ratedOnly')" />
        <div class="sm:col-span-2 lg:col-span-4">
          <ContestTagFilter
            :tags="tags ?? []"
            :selected="filters.tag"
            :state="tagState"
            :is-loading="isTagsPending"
            :has-failed="hasTagsFailed"
            @select="(tag) => update({ tag })"
          />
        </div>
      </template>
    </FilterBar>
    <Notice v-if="tagState === 'unknown'" inline role="status" data-testid="tag-unknown">
      <strong class="font-semibold">{{
        $t('contestTags.unknownTitle', { slug: filters.tag })
      }}</strong>
      {{ $t('contestTags.unknownBody', { slug: filters.tag }) }}
    </Notice>
    <ContestGroup
      v-for="phase in shownPhases"
      :key="phase"
      :phase="phase"
      :filters="listFilters"
      :tag-name="tagName"
      @page="(page) => update({ page })"
    />
  </div>
</template>
