<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRoute, useRouter } from 'vue-router';
import type { MemberSort } from '@/api/types/organizations';
import NumberedPager from '@/components/NumberedPager.vue';
import QueryState from '@/components/QueryState.vue';
import SkeletonBlock from '@/components/SkeletonBlock.vue';
import StatePanel from '@/components/StatePanel.vue';
import SegmentedControl from '@/components/ui/SegmentedControl.vue';
import type { SegmentOption } from '@/components/ui/SegmentedControl.vue';
import { formatNumber } from '@/lib/format';
import { pageFromQuery } from '@/lib/paging';
import { useLocaleStore } from '@/stores/locale.store';
import MemberTable from './MemberTable.vue';
import type { MemberColumn } from './MemberRows.vue';
import { useMembersQuery } from './organizations.queries';
import { useOrganization } from './use-organization';

/** The sorts a member list offers; the default is the first. */
const SORT_OPTIONS: Array<Exclude<MemberSort, 'rating'>> = [
  'performancePoints',
  'points',
  'problemCount',
];
const PAGE_SIZE = 100;

const route = useRoute();
const router = useRouter();
const locale = useLocaleStore();
const { slug } = useOrganization();
const sort = computed<Exclude<MemberSort, 'rating'>>(() => {
  const value = String(route.query.sort ?? SORT_OPTIONS[0]);
  return SORT_OPTIONS.find((option) => option === value) ?? SORT_OPTIONS[0]!;
});
const page = computed(() => pageFromQuery(route.query.page));
const { t } = useI18n();
const sortOptions = computed<SegmentOption<string>[]>(() =>
  SORT_OPTIONS.map((option) => ({ value: option, label: t(`orgs.columns.${option}`) })),
);
/** The sort lives in `?sort=` (the default sort leaves it out); another sort starts from page 1. */
const sortModel = computed({
  get: () => sort.value,
  set: (value: string) =>
    void router.replace({ query: value === SORT_OPTIONS[0] ? {} : { sort: value } }),
});
const { data, error, isPending, refetch } = useMembersQuery(slug, () => ({
  sort: sort.value,
  page: page.value,
  pageSize: PAGE_SIZE,
}));
/** The sorted column first, then the solved count (or the reverse when solved is the sort). */
const columns = computed<MemberColumn[]>(() =>
  sort.value === 'problemCount'
    ? ['problemCount', 'performancePoints']
    : [sort.value, 'problemCount'],
);
const members = computed(() => data.value?.items ?? []);
const footer = computed(() => {
  const first = (page.value - 1) * PAGE_SIZE + 1;
  return {
    first: formatNumber(first, locale.locale),
    last: formatNumber(first + members.value.length - 1, locale.locale),
    total: formatNumber(data.value?.meta.total ?? 0, locale.locale),
  };
});
</script>

<template>
  <div class="flex flex-col gap-4">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <SegmentedControl
        v-model="sortModel"
        :options="sortOptions"
        :label="$t('orgMembership.sortLabel')"
        size="sm"
      />
      <p v-if="data" class="text-sm text-muted-foreground">
        {{ $t('orgMembership.membersFooter', footer) }}
      </p>
    </div>
    <QueryState :loading="isPending" :error="error" @retry="refetch()">
      <template #skeleton><SkeletonBlock class="h-64 w-full" /></template>
      <StatePanel
        v-if="!members.length"
        kind="communityEmpty"
        :title="$t('orgMembership.noMembers')"
      />
      <template v-else>
        <MemberTable :members="members" :columns="columns" />
      </template>
      <NumberedPager
        v-if="data"
        :meta="data.meta"
        :label="$t('orgMembership.membersPager')"
        class="mt-2"
      />
    </QueryState>
  </div>
</template>
