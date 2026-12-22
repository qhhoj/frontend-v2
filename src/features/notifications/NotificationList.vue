<script setup lang="ts">
import { computed, useId } from 'vue';
import type { NotificationItem } from '@/api/types/notifications';
import { useNow } from '@/lib/use-now';
import NotificationRow from './NotificationRow.vue';
import { groupByDay } from './notification-days';

/** The rows grouped "Hôm nay" / "Trước đó"; shared by the drawer and the page. */
const props = defineProps<{
  items: NotificationItem[];
  canMarkRead: boolean;
  isStale: (id: string) => boolean;
}>();
const emit = defineEmits<{ open: [item: NotificationItem]; markRead: [item: NotificationItem] }>();
const baseId = useId();
const now = useNow(60_000);
const groups = computed(() => groupByDay(props.items, new Date(now.value)));
</script>

<template>
  <div class="flex flex-col gap-4">
    <section v-for="group in groups" :key="group.key" :aria-labelledby="`${baseId}-${group.key}`">
      <h2
        :id="`${baseId}-${group.key}`"
        class="text-caption leading-4 font-semibold text-muted-foreground"
      >
        {{ $t(`notifications.${group.key}`) }}
      </h2>
      <ul class="m-0 list-none p-0">
        <NotificationRow
          v-for="item in group.items"
          :key="item.id"
          :item="item"
          :now="now"
          :is-stale="isStale(item.id)"
          :can-mark-read="canMarkRead"
          @open="emit('open', $event)"
          @mark-read="emit('markRead', $event)"
        />
      </ul>
    </section>
  </div>
</template>
