<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRoute, useRouter } from 'vue-router';
import type { TicketListQuery } from '@/api/types/tickets';
import FilterBar from '@/components/ui/FilterBar.vue';
import type { ActiveFilter } from '@/components/ui/FilterBar.vue';
import SegmentedControl from '@/components/ui/SegmentedControl.vue';
import type { SegmentOption } from '@/components/ui/SegmentedControl.vue';
import { hasPermission } from '@/lib/permissions';
import { useSessionStore } from '@/stores/session.store';
import StaffTicketFilters from './StaffTicketFilters.vue';
import { routeQueryFromFilters } from './ticket-filters';

/**
 * The filter bar of the ticket list: a search of the title or creator, whose tickets (own or every one the viewer may
 * see), their state (all, open, closed), and, for holders of `judge.change_ticket`, a "Bộ lọc" panel with the creator and
 * assignee. Filters that came in through a link (awaiting, about my problems, people) show as removable chips.
 */
const props = defineProps<{ filters: TicketListQuery; resultText?: string }>();
const { t } = useI18n();
const route = useRoute();
const router = useRouter();
const session = useSessionStore();
const canFilterByPeople = computed(() => hasPermission(session.user, 'judge.change_ticket'));

const STATUS_OPTIONS = [
  { key: 'all', label: 'tickets.status.all', open: undefined },
  { key: 'open', label: 'tickets.status.open', open: true },
  { key: 'closed', label: 'tickets.status.closed', open: false },
] as const;
const queryFor = (patch: Partial<TicketListQuery>) => ({
  name: 'tickets',
  query: routeQueryFromFilters({ ...props.filters, page: 1, ...patch }),
});
const scopeOptions = computed<SegmentOption[]>(() => [
  { value: 'own', label: t('tickets.scope.own'), to: queryFor({ own: true }) },
  { value: 'all', label: t('tickets.scope.all'), to: queryFor({ own: false }) },
]);
const statusOptions = computed<SegmentOption[]>(() =>
  STATUS_OPTIONS.map((option) => ({
    value: option.key,
    label: t(option.label),
    to: queryFor({ open: option.open }),
  })),
);
const currentStatus = computed(
  () => STATUS_OPTIONS.find((option) => option.open === props.filters.open)?.key ?? 'all',
);

const search = computed({
  get: () => props.filters.q ?? '',
  set: (text: string) => void router.push(queryFor({ q: text })),
});
const chips = computed<ActiveFilter[]>(() => [
  ...(props.filters.user.length
    ? [{ key: 'user', label: t('tickets.chips.creator', { names: props.filters.user.join(', ') }) }]
    : []),
  ...(props.filters.assignee.length
    ? [
        {
          key: 'assignee',
          label: t('tickets.chips.assignee', { names: props.filters.assignee.join(', ') }),
        },
      ]
    : []),
  ...(props.filters.awaiting ? [{ key: 'awaiting', label: t('tickets.chips.awaiting') }] : []),
  ...(props.filters.aboutMine ? [{ key: 'aboutMine', label: t('tickets.chips.aboutMine') }] : []),
]);
const CLEARED: Record<string, Partial<TicketListQuery>> = {
  user: { user: [] },
  assignee: { assignee: [] },
  awaiting: { awaiting: undefined },
  aboutMine: { aboutMine: undefined },
};
const remove = (key: string) => void router.push(queryFor(CLEARED[key] ?? {}));
const clearAll = () =>
  void router.push(queryFor({ user: [], assignee: [], awaiting: undefined, aboutMine: undefined }));
</script>

<template>
  <FilterBar
    v-model:search="search"
    :search-label="$t('tickets.searchLabel')"
    :result-text="resultText"
    :chips="chips"
    :filter-count="canFilterByPeople ? chips.length : 0"
    @remove="remove"
    @clear-all="clearAll"
  >
    <template #view>
      <SegmentedControl
        :model-value="filters.own ? 'own' : 'all'"
        :options="scopeOptions"
        :label="$t('tickets.scopeLabel')"
        size="sm"
      />
      <SegmentedControl
        :model-value="currentStatus"
        :options="statusOptions"
        :label="$t('tickets.statusLabel')"
        size="sm"
      />
    </template>
    <template v-if="canFilterByPeople" #filters>
      <!-- Keyed by the whole URL: a Back or Forward to other filters remounts the inputs, so they never keep text from another query. -->
      <StaffTicketFilters :key="route.fullPath" :filters="filters" />
    </template>
  </FilterBar>
</template>
