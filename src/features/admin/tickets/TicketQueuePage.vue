<script setup lang="ts">
import { computed, shallowRef, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRoute, useRouter } from 'vue-router';
import TicketAlertsStrip from '@/features/tickets/TicketAlertsStrip.vue';
import { ticketQueryFromRoute } from '@/features/tickets/ticket-filters';
import { useTicketsQuery } from '@/features/tickets/tickets.queries';
import { useTicketStream } from '@/features/tickets/use-ticket-stream';
import { usePermissions } from '@/stores/use-permissions';
import { TICKET_STAFF, adminRouteName } from '../admin-screens';
import AdminPageHeader from '../ui/AdminPageHeader.vue';
import AppButton from '@/components/ui/AppButton.vue';
import TicketQueueDetail from './TicketQueueDetail.vue';
import TicketQueueFilters from './TicketQueueFilters.vue';
import TicketQueueTable from './TicketQueueTable.vue';
import { seedQueueQuery, ticketIdOf } from './ticket-queue';

const route = useRoute();
const router = useRouter();
const { can } = usePermissions();
/** Ticket staff see every ticket; a problem setter reaches the queue for the tickets about their problems. */
const isStaff = can(TICKET_STAFF);
// The first visit writes the queue's defaults into the URL once, and the first request already uses them.
const seeded = seedQueueQuery(route.query, isStaff);
if (seeded !== route.query) void router.replace({ query: seeded });
const filters = shallowRef(ticketQueryFromRoute(seeded));
/** Follows the URL only while this screen is the current route: leaving it clears the query and must not refetch. */
watch(
  () => route.query,
  (query) => {
    if (route.name === adminRouteName('tickets')) filters.value = ticketQueryFromRoute(query);
  },
);
const ticketId = computed(() => ticketIdOf(route.query));
const { data, error, isPending, refetch } = useTicketsQuery(filters);
const { isLive, announcement } = useTicketStream(null);
const { t } = useI18n();
const resultText = computed(() => {
  const meta = data.value?.meta;
  return meta && 'total' in meta ? t('admin.tickets.total', { count: meta.total }) : undefined;
});
</script>

<template>
  <div class="flex w-full flex-col gap-4">
    <AdminPageHeader
      :title="$t('admin.tickets.title')"
      :lead="$t('admin.tickets.lead')"
      :meta="isLive ? [$t('admin.tickets.live')] : []"
    >
      <template v-if="isStaff" #actions>
        <AppButton :to="{ name: adminRouteName('cannedReplies') }">
          {{ $t('admin.cannedReplies.openFromQueue') }}
        </AppButton>
      </template>
    </AdminPageHeader>
    <TicketAlertsStrip />
    <p class="sr-only" aria-live="polite" data-testid="queue-live">{{ announcement }}</p>
    <TicketQueueFilters
      :filters="filters"
      :ticket-id="ticketId"
      :result-text="resultText"
      :is-staff="isStaff"
    />
    <div
      class="grid items-start gap-4"
      :class="ticketId && 'xl:grid-cols-[var(--qh-sidebar-width)_minmax(0,1fr)]'"
    >
      <TicketQueueTable
        :items="data?.items ?? []"
        :meta="data?.meta"
        :loading="isPending"
        :error="error"
        :filters="filters"
        :ticket-id="ticketId"
        :narrow="ticketId !== null"
        :class="ticketId && 'max-xl:hidden'"
        @retry="refetch()"
      />
      <TicketQueueDetail v-if="ticketId" :key="ticketId" :ticket-id="ticketId" />
    </div>
  </div>
</template>
