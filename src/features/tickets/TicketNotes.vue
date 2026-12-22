<script setup lang="ts">
import { ref, watch } from 'vue';
import type { TicketDetail } from '@/api/types/tickets';
import Card from '@/components/ui/Card.vue';
import AppButton from '@/components/ui/AppButton.vue';
import { useTicketPatch } from './use-ticket-patch';

/**
 * Notes: assignees and staff see and edit them (`can.editNotes`); readers without access get no
 * notes card (the page renders this only when `notes` is non-null).
 */
const props = defineProps<{ ticket: TicketDetail }>();
const draft = ref(props.ticket.notes ?? '');
/**
 * Set by typing, cleared once a save of this very text is accepted: a refetch never overwrites text
 * the viewer is still working on.
 */
const isEdited = ref(false);
watch(
  () => props.ticket.notes,
  (notes) => {
    if (!isEdited.value) draft.value = notes ?? '';
  },
);
const { isPending, failureKey, patch } = useTicketPatch(props.ticket.id);
const save = () => {
  const notes = draft.value;
  patch({ notes }, () => (isEdited.value = draft.value !== notes));
};
</script>

<template>
  <Card as="section" class="flex flex-col gap-3 p-5">
    <h2 class="text-sm font-semibold">
      {{ ticket.can.assign ? $t('ticket.notesInternal') : $t('ticket.notes') }}
    </h2>
    <form v-if="ticket.can.editNotes" class="flex flex-col gap-3" novalidate @submit.prevent="save">
      <label class="flex flex-col gap-1.5 text-sm font-medium">
        <span class="sr-only">{{ $t('ticket.notes') }}</span>
        <textarea
          v-model="draft"
          name="notes"
          rows="5"
          class="rounded-cell border border-input bg-card px-3.5 py-2.5 text-base text-foreground"
          @input="isEdited = true"
        />
      </label>
      <div class="flex justify-end">
        <AppButton type="submit" tone="primary" :loading="isPending">
          {{ $t('common.save') }}
        </AppButton>
      </div>
    </form>
    <p v-else class="whitespace-pre-wrap text-sm">{{ ticket.notes || $t('ticket.noNotes') }}</p>
    <p class="text-meta text-muted-foreground">{{ $t('ticket.notesHint') }}</p>
    <p v-if="failureKey" role="alert" class="text-meta text-destructive">
      {{ $t(failureKey) }}
    </p>
  </Card>
</template>
