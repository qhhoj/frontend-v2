<script setup lang="ts">
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ApiError } from '@/api/client';
import StatePanel from '@/components/StatePanel.vue';
import AppButton from '@/components/ui/AppButton.vue';
import Card from '@/components/ui/Card.vue';
import Notice from '@/components/ui/Notice.vue';
import PageHeader from '@/components/ui/PageHeader.vue';
import { formatNumber } from '@/lib/format';
import { translate } from '@/i18n';
import { useLocaleStore } from '@/stores/locale.store';
import TicketAlertsStrip from './TicketAlertsStrip.vue';
import TicketFilterNav from './TicketFilterNav.vue';
import TicketTable from './TicketTable.vue';
import { ticketQueryFromRoute } from './ticket-filters';
import { useTicketsQuery } from './tickets.queries';
import { useTicketStream } from './use-ticket-stream';

const route = useRoute();
const router = useRouter();
const locale = useLocaleStore();
const filters = computed(() => ticketQueryFromRoute(route.query));
const { data, error, isPending, refetch } = useTicketsQuery(filters);
const { isLive, announcement } = useTicketStream(null);

const tickets = computed(() => data.value?.items ?? []);
const total = computed(() => data.value?.meta.total ?? 0);
/** The count above the list, with a note while the live feed is on. */
const resultText = computed(() =>
  data.value
    ? translate('tickets.count', { total: formatNumber(total.value, locale.locale) }) +
      (isLive.value ? translate('ticket.liveFooter') : '')
    : undefined,
);
const clearFilters = () => void router.push({ name: 'tickets' });
const isSignedOut = computed(() => error.value instanceof ApiError && error.value.status === 401);
/** The viewer's whole list with no filter: an empty result here means "you have not filed one yet". */
const isDefaultList = computed(
  () =>
    filters.value.own &&
    filters.value.open === undefined &&
    !filters.value.user.length &&
    !filters.value.assignee.length,
);
</script>

<template>
  <div class="page-column">
    <PageHeader :title="$t('tickets.title')" :lead="$t('tickets.lead')">
      <template #actions>
        <AppButton tone="primary" :to="{ name: 'ticket-new' }">
          {{ $t('tickets.newTicket') }}
        </AppButton>
      </template>
    </PageHeader>
    <TicketAlertsStrip />
    <TicketFilterNav :filters="filters" :result-text="resultText" />
    <p class="sr-only" aria-live="polite">{{ announcement }}</p>
    <TicketTable v-if="isPending" :tickets="[]" loading />
    <Card v-else-if="isSignedOut" as="div">
      <StatePanel kind="signIn" :title="$t('tickets.signInTitle')" :body="$t('tickets.signInBody')">
        <AppButton tone="primary" :to="{ name: 'login', query: { redirect: route.fullPath } }">
          {{ $t('tickets.signIn') }}
        </AppButton>
      </StatePanel>
    </Card>
    <template v-else>
      <!-- A failed refresh keeps the rows already shown: the notice sits above them. -->
      <Notice v-if="error" tone="danger" :title="$t('tickets.errorTitle')">
        {{ $t('tickets.errorBody') }}
        <template #action>
          <AppButton size="sm" @click="refetch()">{{ $t('common.retry') }}</AppButton>
        </template>
      </Notice>
      <Card v-if="data && !tickets.length && isDefaultList" as="div">
        <StatePanel kind="empty" :title="$t('tickets.emptyTitle')" :body="$t('tickets.emptyBody')">
          <AppButton :to="{ name: 'ticket-new' }">{{ $t('tickets.newTicket') }}</AppButton>
        </StatePanel>
      </Card>
      <TicketTable
        v-else-if="data"
        :tickets="tickets"
        :meta="data.meta"
        :empty-text="$t('tickets.noMatch')"
        filtered
        @clear-filters="clearFilters"
      />
    </template>
  </div>
</template>
