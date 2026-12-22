<script setup lang="ts">
import { computed } from 'vue';
import type { Router } from 'vue-router';
import { useRoute, useRouter } from 'vue-router';
import { ApiError } from '@/api/client';
import { loadErrorOf } from '@/api/load-error';
import QueryState from '@/components/QueryState.vue';
import StatePanel from '@/components/StatePanel.vue';
import AppButton from '@/components/ui/AppButton.vue';
import SplitLayout from '@/components/ui/SplitLayout.vue';
import { usePageTitle } from '@/router/page-title';
import TicketHeader from './TicketHeader.vue';
import TicketMessages from './TicketMessages.vue';
import TicketNotes from './TicketNotes.vue';
import TicketPageSkeleton from './TicketPageSkeleton.vue';
import TicketReply from './TicketReply.vue';
import { cannedContextOf } from './canned/canned-text';
import TicketSidePanel from './TicketSidePanel.vue';
import TicketStaffActions from './TicketStaffActions.vue';
import { useTicketQuery } from './tickets.queries';
import { useTicketStream } from './use-ticket-stream';

const route = useRoute();
const router = useRouter();
/** Follows the route: a jump to another ticket reloads the page's data and moves the live feed. */
const id = computed(() => String(route.params.id));
const { data: ticket, error, isPending, refetch } = useTicketQuery(id);
const { isLive, announcement } = useTicketStream(id);
const justSent = takeSentFlag(router);
/** Why there is no ticket to show; an open one stays, with the reply being typed, when a refresh fails. */
const status = computed(() => {
  const failure = loadErrorOf({ data: ticket, error });
  return failure instanceof ApiError ? failure.status : null;
});
usePageTitle(() => ticket.value?.title);
/** Handlers (`can.assign`, the backend's `judge.change_ticket` answer) get the canned-reply picker. */
const cannedContext = computed(() =>
  ticket.value?.can.assign ? cannedContextOf(ticket.value) : null,
);

/**
 * The new-ticket page opens this ticket with `ticketSent`. The flag is read once and cleared, so a
 * reload does not greet again.
 */
function takeSentFlag(current: Router): boolean {
  const sent = current.options.history.state.ticketSent === true;
  if (sent) window.history.replaceState({ ...window.history.state, ticketSent: false }, '');
  return sent;
}
</script>

<template>
  <div class="page-column">
    <StatePanel
      v-if="status === 404"
      kind="notFound"
      :title="$t('ticket.notFoundTitle')"
      is-page-heading
    />
    <StatePanel
      v-else-if="status === 403"
      kind="forbidden"
      :title="$t('ticket.forbiddenTitle')"
      :body="$t('ticket.forbiddenBody')"
      is-page-heading
    >
      <AppButton :to="{ name: 'tickets' }">{{ $t('ticket.backToList') }}</AppButton>
    </StatePanel>
    <QueryState v-else :loading="isPending" :error="error" @retry="refetch()">
      <template #skeleton><TicketPageSkeleton /></template>
      <template v-if="ticket">
        <StatePanel
          v-if="justSent"
          kind="sent"
          :title="$t('ticket.sentTitle')"
          :body="$t('ticket.sentBody')"
        />
        <!-- Keyed by ticket: a jump between tickets remounts the panels, so drafts and PATCHes never cross over. -->
        <div :key="ticket.id" class="flex flex-col gap-6">
          <TicketHeader :ticket="ticket" />
          <SplitLayout :aside-label="$t('ticket.status')" :aside-first-below-lg="false">
            <TicketMessages :ticket="ticket" :is-live="isLive" />
            <!-- The reply box stays in reach at the end of a long thread; it folds to one row until it takes focus. -->
            <div class="sticky bottom-4 z-sticky rounded-card shadow-float">
              <TicketReply :ticket-id="ticket.id" :canned-context="cannedContext" compact />
            </div>
            <template #aside>
              <TicketSidePanel :ticket="ticket" />
              <TicketNotes v-if="ticket.notes !== null" :ticket="ticket" />
              <TicketStaffActions
                v-if="ticket.can.markGood || ticket.can.assign"
                :ticket="ticket"
              />
            </template>
          </SplitLayout>
        </div>
      </template>
    </QueryState>
    <!-- Live announcements: one line per settled burst, read by screen readers without moving focus. -->
    <p class="sr-only" aria-live="polite" data-testid="ticket-live">{{ announcement }}</p>
  </div>
</template>
