<script setup lang="ts">
import type { TicketLink } from '@/api/types/tickets';
import Chip from '@/components/ui/Chip.vue';

defineProps<{ link: TicketLink }>();
</script>

<template>
  <Chip v-if="link.type === 'problem'" class="font-mono">{{ link.key ?? link.title }}</Chip>
  <Chip v-else>{{ $t('tickets.general') }}</Chip>
</template>
