<script setup lang="ts">
import PageHeader from '@/components/ui/PageHeader.vue';
import { computed } from 'vue';
import type { TicketDetail } from '@/api/types/tickets';
import Chip from '@/components/ui/Chip.vue';
import StateBit from '@/components/StateBit.vue';
import { formatNumber } from '@/lib/format';
import { formatDate } from '@/lib/format-date';
import { useLocaleStore } from '@/stores/locale.store';
import { useSessionStore } from '@/stores/session.store';
import TicketLinkChip from './TicketLinkChip.vue';
import TicketStatusPill from './TicketStatusPill.vue';
import { shortTicketId } from './ticket-filters';

const props = defineProps<{ ticket: TicketDetail }>();
const session = useSessionStore();
const locale = useLocaleStore();
const isCreator = computed(() => session.user?.id === props.ticket.creator.id);
/** Staff is the backend's `judge.change_ticket` answer (`can.assign`), never the staff flag. */
const isStaffView = computed(() => props.ticket.can.assign && !isCreator.value);
/** The line under the title: the opening date and the message count; the creator and handlers are in the rail. */
const meta = computed(() => ({
  date: formatDate(props.ticket.createdAt, 'datetime', locale.locale),
  count: formatNumber(props.ticket.messageCount, locale.locale),
}));
/** A general issue's address becomes a link only when it is http or https; anything else stays plain text. */
function isWebUrl(text: string): boolean {
  try {
    const { protocol } = new URL(text);
    return protocol === 'http:' || protocol === 'https:';
  } catch {
    return false;
  }
}
const LINK_CLASS =
  'inline-flex flex-wrap items-center gap-2 text-sm text-foreground hover:underline';
</script>

<template>
  <div data-testid="ticket-header">
    <PageHeader
      :title="ticket.title"
      :crumbs="[
        { label: $t('ticket.list'), to: { name: 'tickets' } },
        { label: shortTicketId(ticket.id), mono: true },
      ]"
      :back="{ to: { name: 'tickets' }, label: $t('ticket.list') }"
    >
      <template #meta>
        <TicketStatusPill :is-open="ticket.isOpen" :is-contributive="ticket.isContributive" />
        <Chip v-if="isCreator" tone="accent">{{ $t('ticket.yours') }}</Chip>
        <span v-else-if="isStaffView" class="inline-flex items-center gap-2 font-semibold">
          <StateBit variant="staff" size="inline" />
          {{ $t('ticket.staffView') }}
        </span>
        <RouterLink
          v-if="ticket.link.type === 'problem' && ticket.link.url"
          :to="ticket.link.url"
          :class="LINK_CLASS"
        >
          <TicketLinkChip :link="ticket.link" />
          <span>{{ ticket.link.title }}</span>
        </RouterLink>
        <a
          v-else-if="ticket.link.type === 'general' && isWebUrl(ticket.link.url)"
          :href="ticket.link.url"
          target="_blank"
          rel="noopener noreferrer"
          :class="LINK_CLASS"
        >
          <TicketLinkChip :link="ticket.link" />
          <span class="break-all">{{ ticket.link.title }}</span>
        </a>
        <span v-else :class="LINK_CLASS">
          <TicketLinkChip :link="ticket.link" />
          <span class="break-all">{{ ticket.link.title }}</span>
        </span>
      </template>
      <template #lead>
        <p class="text-meta text-muted-foreground">{{ $t('ticket.metaShort', meta) }}</p>
      </template>
    </PageHeader>
  </div>
</template>
