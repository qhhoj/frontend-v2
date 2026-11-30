<script setup lang="ts">
import { SlidersHorizontal, X } from 'lucide-vue-next';
import { computed, ref, useId } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { NOTIFICATION_STATES } from '@/api/types/notifications';
import EmptyState from '@/components/EmptyState.vue';
import InlineBit from '@/components/InlineBit.vue';
import NumberedPager from '@/components/NumberedPager.vue';
import QueryState from '@/components/QueryState.vue';
import AppButton from '@/components/ui/AppButton.vue';
import Chip from '@/components/ui/Chip.vue';
import SegmentedControl from '@/components/ui/SegmentedControl.vue';
import PageHeader from '@/components/ui/PageHeader.vue';
import Card from '@/components/ui/Card.vue';
import SettingsNotice from '@/features/account/settings/SettingsNotice.vue';
import { translate } from '@/i18n';
import { pageFromQuery } from '@/lib/paging';
import MarkAllReadButton from './MarkAllReadButton.vue';
import NotificationList from './NotificationList.vue';
import NotificationsPageSkeleton from './NotificationsPageSkeleton.vue';
import { NOTIFICATION_BITS } from './notification-bits';
import { filterLink, kindGroupFromQuery, stateFromQuery } from './notification-filters';
import { KIND_GROUPS, kindsOfGroup } from './notification-kinds';
import NotificationLoadError from './NotificationLoadError.vue';
import { DRAWER_QUERY, useNotificationsQuery, useUnreadCountQuery } from './notifications.queries';
import { useOpenNotification } from './use-open-notification';

/** Page: the status choice and "Bộ lọc" (kind) in one bar, the inbox grouped by day, "Đánh dấu tất cả đã đọc" in the header. */
const route = useRoute();
const state = computed(() => stateFromQuery(route.query.state));
const group = computed(() => kindGroupFromQuery(route.query.kind));
/** `kind` is the repeatable query of the backend ask. */
const query = computed(() => ({
  state: state.value,
  page: pageFromQuery(route.query.page),
  ...(group.value === null ? {} : { kind: kindsOfGroup(group.value) }),
}));
const listQuery = useNotificationsQuery(query);
const countQuery = useUnreadCountQuery();
/** The board's rail counts: all (the drawer's own read, shared), unread (the poll), read = all - unread. */
const allQuery = useNotificationsQuery(DRAWER_QUERY);
const opener = useOpenNotification();

const items = computed(() => listQuery.data.value?.items ?? []);
const meta = computed(() => listQuery.data.value?.meta);
const unread = computed(() => countQuery.data.value?.count ?? 0);
const totals = computed(() => {
  const all = allQuery.data.value?.meta.total;
  return all === undefined
    ? null
    : { all, unread: unread.value, read: Math.max(all - unread.value, 0) };
});
const stateSuffix = computed(() => translate(`notifications.stateSuffix.${state.value}`));
const hasMorePages = computed(() => (meta.value?.total ?? 0) > (meta.value?.pageSize ?? Infinity));
const canReadAll = computed(() => unread.value > 0 && opener.canMarkRead.value);
/** Why "mark all read" failed (the button reports it); its success is a toast. */
const readAllFailureKey = ref<string | null>(null);
const router = useRouter();
const isPanelOpen = ref(group.value !== null);
const panelId = useId();
/** The one status choice stays on the bar (links: the choice lives in the URL); the kind waits behind "Bộ lọc". */
const stateOptions = computed(() =>
  NOTIFICATION_STATES.map((option) => ({
    value: option,
    label: translate(`notifications.filters.${option}`),
    to: filterLink(option, group.value),
    ...(totals.value ? { count: totals.value[option] } : {}),
  })),
);
</script>

<template>
  <div class="page-column">
    <PageHeader :title="$t('notifications.title')" :lead="$t('notifications.lead')">
      <template #start><InlineBit :kind="NOTIFICATION_BITS.header" /></template>
      <template v-if="canReadAll" #actions>
        <MarkAllReadButton @failed="readAllFailureKey = $event" />
      </template>
    </PageHeader>
    <SettingsNotice
      v-if="!opener.canMarkRead.value"
      tone="info"
      :bit="NOTIFICATION_BITS.impersonating"
    >
      {{ $t('notifications.impersonating') }}
    </SettingsNotice>
    <SettingsNotice v-if="readAllFailureKey" tone="error" :bit="NOTIFICATION_BITS.readAllFailed">
      {{ $t(readAllFailureKey) }}
    </SettingsNotice>
    <SettingsNotice v-if="opener.lastStaleId.value" tone="warning" :bit="NOTIFICATION_BITS.stale">
      {{ $t('notifications.staleOpened') }}
    </SettingsNotice>
    <div class="flex flex-col gap-2">
      <div class="flex flex-wrap items-center gap-2">
        <SegmentedControl
          :label="$t('notifications.statusLabel')"
          :options="stateOptions"
          :model-value="state"
          class="max-w-full whitespace-nowrap"
        />
        <AppButton
          data-testid="notification-filter-toggle"
          :aria-expanded="isPanelOpen"
          :aria-controls="panelId"
          @click="isPanelOpen = !isPanelOpen"
        >
          <template #icon><SlidersHorizontal class="size-4" aria-hidden="true" /></template>
          {{ $t('common.table.filters') }}
          <Chip v-if="group !== null" size="sm" class="font-mono tabular-nums">1</Chip>
        </AppButton>
      </div>
      <div
        v-show="isPanelOpen"
        :id="panelId"
        role="group"
        :aria-label="$t('notifications.kindLabel')"
        class="flex flex-wrap items-center gap-2 rounded-row border border-border bg-card p-3"
      >
        <span class="text-caption font-semibold text-muted-foreground">
          {{ $t('notifications.kindLabel') }}
        </span>
        <Chip
          v-for="option in KIND_GROUPS"
          :key="option"
          interactive
          size="md"
          :pressed="option === group"
          :to="filterLink(state, option === group ? null : option)"
          :aria-current="option === group ? 'page' : undefined"
        >
          {{ $t(`notifications.kinds.${option}`) }}
        </Chip>
      </div>
      <ul v-if="group !== null" class="m-0 flex list-none flex-wrap items-center gap-2 p-0">
        <li>
          <Chip
            interactive
            :aria-label="
              $t('common.table.removeFilter', { label: $t(`notifications.kinds.${group}`) })
            "
            @click="router.push(filterLink(state, null))"
          >
            {{ $t(`notifications.kinds.${group}`) }}
            <X aria-hidden="true" class="text-muted-foreground" :stroke-width="1.75" />
          </Chip>
        </li>
      </ul>
    </div>
    <Card
      as="section"
      data-testid="notifications-card"
      class="p-4 sm:p-6"
      :aria-label="$t('notifications.title')"
    >
      <NotificationLoadError
        v-if="listQuery.error.value"
        :error="listQuery.error.value"
        @retry="listQuery.refetch()"
      />
      <QueryState
        v-else
        :loading="listQuery.isLoading.value"
        :error="null"
        @retry="listQuery.refetch()"
      >
        <template #skeleton><NotificationsPageSkeleton /></template>
        <template v-if="items.length === 0">
          <EmptyState v-if="state === 'all' && group === null">
            {{ $t('notifications.empty') }} {{ $t('notifications.emptyBody') }}
          </EmptyState>
          <EmptyState v-else compact :kind="NOTIFICATION_BITS.empty">
            <strong class="block">
              {{
                group === null
                  ? $t(`notifications.filteredEmpty.${state}`)
                  : $t('notifications.filteredEmpty.kind', {
                      kind: $t(`notifications.kinds.${group}`),
                      state: stateSuffix,
                    })
              }}
            </strong>
            <span class="block">{{ $t('notifications.filteredHint') }}</span>
            <template #action>
              <AppButton :to="filterLink('all')">{{ $t('common.clearFilters') }}</AppButton>
            </template>
          </EmptyState>
        </template>
        <template v-else>
          <NotificationList
            :items="items"
            :can-mark-read="opener.canMarkRead.value"
            :is-stale="opener.isStale"
            @open="(item) => void opener.open(item)"
            @mark-read="opener.markRead"
          />
          <footer
            v-if="meta && hasMorePages"
            class="mt-4 flex justify-end border-t border-border pt-3"
          >
            <NumberedPager :meta="meta" :label="$t('notifications.pager')" />
          </footer>
        </template>
      </QueryState>
    </Card>
  </div>
</template>
