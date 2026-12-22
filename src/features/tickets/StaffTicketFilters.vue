<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import type { TicketListQuery } from '@/api/types/tickets';
import FormField from '@/components/ui/FormField.vue';
import TextInput from '@/components/ui/TextInput.vue';
import { parseUsernames, routeQueryFromFilters } from './ticket-filters';

/**
 * Creator and assignee filters, the panel of `TicketFilterNav` for holders of
 * `judge.change_ticket`; a changed one applies on Enter and on blur.
 */
const props = defineProps<{ filters: TicketListQuery }>();
const router = useRouter();
const creatorText = ref(props.filters.user.join(', '));
const assigneeText = ref(props.filters.assignee.join(', '));

function apply() {
  const user = parseUsernames(creatorText.value);
  const assignee = parseUsernames(assigneeText.value);
  const isUnchanged =
    user.join() === props.filters.user.join() && assignee.join() === props.filters.assignee.join();
  if (isUnchanged) return;
  void router.push({
    name: 'tickets',
    query: routeQueryFromFilters({ ...props.filters, user, assignee, page: 1 }),
  });
}
</script>

<template>
  <form class="grid gap-3 sm:col-span-2 sm:grid-cols-2 lg:col-span-4" @submit.prevent="apply">
    <p class="text-meta text-muted-foreground sm:col-span-2">{{ $t('tickets.staffFilters') }}</p>
    <FormField :label="$t('tickets.creator')">
      <TextInput v-model="creatorText" name="user" type="text" @blur="apply" />
    </FormField>
    <FormField :label="$t('tickets.assignee')">
      <TextInput v-model="assigneeText" name="assignee" type="text" @blur="apply" />
    </FormField>
  </form>
</template>
