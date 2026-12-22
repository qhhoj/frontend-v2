<script setup lang="ts">
import { computed } from 'vue';
import type { TicketDetail } from '@/api/types/tickets';
import Card from '@/components/ui/Card.vue';
import UserName from '@/components/UserName.vue';
import AppButton from '@/components/ui/AppButton.vue';
import { formatAgo } from '@/lib/format-date';
import { useNow } from '@/lib/use-now';
import { useLocaleStore } from '@/stores/locale.store';
import { useSessionStore } from '@/stores/session.store';
import { useTicketPatch } from './use-ticket-patch';

const props = defineProps<{ ticket: TicketDetail }>();
const session = useSessionStore();
const locale = useLocaleStore();
const now = useNow(60_000);
const { isPending, failureKey, patch } = useTicketPatch(props.ticket.id);
/** Creators close and reopen their own tickets; staff (`can.assign`) may do it on any they can read. */
const canToggle = computed(
  () => session.user?.id === props.ticket.creator.id || props.ticket.can.assign,
);
const toggleLabel = computed(() => (props.ticket.isOpen ? 'ticket.close' : 'ticket.reopen'));
const DT = 'text-meta font-semibold text-muted-foreground';
const DD = 'text-sm';
</script>

<template>
  <Card as="div" padding="md" class="flex flex-col gap-4">
    <section class="flex flex-col gap-2">
      <h2 class="text-sm font-semibold">{{ $t('ticket.status') }}</h2>
      <p class="text-meta text-muted-foreground">{{ $t('ticket.statusHint') }}</p>
      <AppButton
        v-if="canToggle"
        data-testid="toggle-open"
        block
        :loading="isPending"
        @click="patch({ isOpen: !ticket.isOpen })"
      >
        {{ $t(toggleLabel) }}
      </AppButton>
      <p v-if="failureKey" role="alert" class="text-meta text-destructive">
        {{ $t(failureKey) }}
      </p>
    </section>

    <dl class="grid border-t border-border pt-4 grid-cols-[auto_1fr] gap-x-4 gap-y-3">
      <dt :class="DT">{{ $t('ticket.creator') }}</dt>
      <dd :class="DD">
        <UserName :username="ticket.creator.username" :rating="ticket.creator.rating" />
      </dd>
      <dt :class="DT">{{ $t('ticket.assignees') }}</dt>
      <dd :class="DD">
        <template v-if="ticket.assignees.length">
          <template v-for="(assignee, index) in ticket.assignees" :key="assignee.id">
            <UserName :username="assignee.username" :rating="assignee.rating" />
            <span v-if="index < ticket.assignees.length - 1">, </span>
          </template>
        </template>
        <template v-else>{{ $t('tickets.unassigned') }}</template>
      </dd>
      <dt :class="DT">{{ $t('ticket.updated') }}</dt>
      <dd :class="DD">{{ formatAgo(ticket.lastMessageAt, now, locale.locale) }}</dd>
    </dl>
  </Card>
</template>
