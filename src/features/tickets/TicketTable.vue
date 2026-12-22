<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import type { NumberedPageMeta } from '@/api/client';
import type { TicketListItem } from '@/api/types/tickets';
import UserName from '@/components/UserName.vue';
import DataTable from '@/components/ui/DataTable.vue';
import type { DataTableColumn } from '@/components/ui/DataTableColumns';
import { formatNumber } from '@/lib/format';
import { formatAgo } from '@/lib/format-date';
import { useNow } from '@/lib/use-now';
import { useLocaleStore } from '@/stores/locale.store';
import TicketLinkChip from './TicketLinkChip.vue';
import TicketStatusPill from './TicketStatusPill.vue';
import { shortTicketId } from './ticket-filters';

/**
 * The ticket list: the kit `DataTable`; a row opens the ticket. Below 640 px each row is a card
 * (title, status, facts).
 */
defineProps<{
  tickets: TicketListItem[];
  loading?: boolean;
  meta?: NumberedPageMeta;
  emptyText?: string;
  /** The list is empty because of filters: the empty state offers to clear them. */
  filtered?: boolean;
}>();
defineEmits<{ clearFilters: [] }>();
const { t } = useI18n();
const locale = useLocaleStore();
// Relative times ("2 giờ trước") only move minute by minute.
const now = useNow(60_000);
const columns = computed<DataTableColumn[]>(() => [
  { key: 'title', label: t('tickets.columns.title'), priority: 'primary' },
  { key: 'status', label: t('tickets.columns.status'), priority: 'badge' },
  {
    key: 'assignees',
    label: t('tickets.columns.assignees'),
    hideBelow: 'md',
    cellClass: 'min-w-36',
  },
  { key: 'messages', label: t('tickets.columns.messages'), align: 'end', hideBelow: 'md' },
  { key: 'updated', label: t('tickets.columns.updated'), cellClass: 'whitespace-nowrap' },
]);
const target = (ticket: TicketListItem) => ({ name: 'ticket', params: { id: ticket.id } });
</script>

<template>
  <DataTable
    :columns="columns"
    :rows="tickets"
    :row-key="(ticket) => ticket.id"
    :label="$t('tickets.title')"
    :row-to="target"
    :loading="loading"
    :filtered="filtered"
    :empty-text="emptyText"
    :pager="meta && { meta, label: $t('tickets.pager') }"
    @clear-filters="$emit('clearFilters')"
  >
    <template #cell-title="{ row }">
      <RouterLink :to="target(row)" class="block font-semibold text-foreground hover:underline">
        {{ row.title }}
      </RouterLink>
      <span class="mt-1 flex flex-wrap items-center gap-2">
        <TicketLinkChip :link="row.link" />
        <span class="text-caption text-muted-foreground tabular-nums">{{
          shortTicketId(row.id)
        }}</span>
      </span>
    </template>
    <template #cell-status="{ row }">
      <TicketStatusPill :is-open="row.isOpen" :is-contributive="row.isContributive" />
    </template>
    <template #cell-assignees="{ row }">
      <span class="text-muted-foreground">
        <template v-for="(user, index) in row.assignees" :key="user.id"
          ><template v-if="index">, </template
          ><UserName :username="user.username" :rating="user.rating"
        /></template>
        <template v-if="!row.assignees.length">{{ $t('tickets.unassigned') }}</template>
      </span>
    </template>
    <template #cell-messages="{ row }">{{
      formatNumber(row.messageCount, locale.locale)
    }}</template>
    <template #cell-updated="{ row }">
      <span class="text-muted-foreground">{{
        formatAgo(row.lastMessageAt, now, locale.locale)
      }}</span>
    </template>
  </DataTable>
</template>
