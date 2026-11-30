<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { Ban } from 'lucide-vue-next';
import type { NumberedPageMeta } from '@/api/client';
import type { IntegrationClient, IntegrationScope } from '@/api/types/integration-clients';
import { formatDate } from '@/lib/format-date';
import { useLocaleStore } from '@/stores/locale.store';
import AdminChip from '../ui/AdminChip.vue';
import type { ChipTone } from '../ui/AdminChip.vue';
import RowMenu from '@/components/ui/RowMenu.vue';
import type { RowMenuItem } from '@/components/ui/RowMenu.vue';
import AdminDataTable from '../ui/table/AdminDataTable.vue';
import type { AdminColumn } from '../ui/table/table-columns';
import { SCOPE_KEYS } from './integration-form';

/** The card takes focus after a revoke (`tabindex=-1`, id `integration-table`). On a phone each client is a card. */
const props = defineProps<{
  clients: IntegrationClient[];
  meta?: NumberedPageMeta;
  isLocked: boolean;
  loading: boolean;
  error: unknown;
}>();
const emit = defineEmits<{ revoke: [client: IntegrationClient]; retry: [] }>();
defineSlots<{ empty?: () => unknown }>();
const locale = useLocaleStore();
const { t } = useI18n();

const columns = computed<AdminColumn[]>(() => [
  {
    key: 'name',
    label: t('admin.integrations.table.name'),
    priority: 'primary',
    cellClass: 'min-w-48',
  },
  { key: 'state', label: t('admin.integrations.table.state'), priority: 'badge' },
  { key: 'scopes', label: t('admin.integrations.table.scopes'), priority: 'meta' },
  { key: 'lastUsed', label: t('admin.integrations.table.lastUsed'), priority: 'meta' },
  { key: 'cidrs', label: t('admin.integrations.table.cidrs'), priority: 'meta' },
]);
const dateOf = (value: string) => formatDate(value, 'datetime', locale.locale);
type ClientState = 'revoked' | 'expired' | 'active';
/** Revoked wins over expired: both end the key, but revoking is the staff's act. */
const stateOf = (client: IntegrationClient): ClientState => {
  if (client.revokedAt) return 'revoked';
  return client.expiresAt && new Date(client.expiresAt).getTime() <= Date.now()
    ? 'expired'
    : 'active';
};
const STATE_TONES: Record<ClientState, ChipTone> = {
  active: 'positive',
  expired: 'caution',
  revoked: 'neutral',
};
const stateText = (client: IntegrationClient) => {
  const state = stateOf(client);
  if (state === 'revoked')
    return t('admin.integrations.table.revokedAt', { date: dateOf(client.revokedAt!) });
  if (state === 'expired')
    return t('admin.integrations.table.expiredAt', { date: dateOf(client.expiresAt!) });
  return t('admin.integrations.table.active');
};
/** Revoking is the one row action and the last item of the menu, in the danger tone. */
const menuItems = (client: IntegrationClient): RowMenuItem[] => [
  {
    label: t('admin.integrations.table.revoke'),
    icon: Ban,
    danger: true,
    disabled: props.isLocked,
    run: () => emit('revoke', client),
  },
];
const scopeText = (scope: IntegrationScope) =>
  t(`admin.integrations.form.scope.${SCOPE_KEYS[scope]}`);
</script>

<template>
  <AdminDataTable
    id="integration-table"
    :pager="meta ? { meta, label: $t('admin.integrations.table.pager') } : undefined"
    data-testid="integration-table"
    tabindex="-1"
    class="focus-visible:-outline-offset-2"
    :columns="columns"
    :rows="clients"
    :row-key="(client) => client.id"
    :row-label="(client) => client.name"
    :row-attrs="(client) => ({ 'data-client': client.id })"
    :label="$t('admin.integrations.table.caption')"
    :loading="loading"
    :error="error"
    :skeleton-rows="3"
    @retry="$emit('retry')"
  >
    <template #cell-name="{ row }">
      <span class="block font-semibold">{{ row.name }}</span>
      <span class="block font-mono text-caption leading-4 text-muted-foreground"
        >{{ row.keyPrefix }}…</span
      >
      <span class="block text-caption leading-4 text-muted-foreground">{{
        $t('admin.integrations.table.actsAsUser', { username: row.actsAs.username })
      }}</span>
    </template>
    <template #cell-state="{ row }">
      <AdminChip :tone="STATE_TONES[stateOf(row)]">{{ stateText(row) }}</AdminChip>
    </template>
    <template #cell-scopes="{ row }">
      <span class="inline-flex flex-wrap gap-1">
        <AdminChip v-for="scope in row.scopes" :key="scope" :title="scope">
          {{ scopeText(scope) }}
        </AdminChip>
      </span>
    </template>
    <template #cell-lastUsed="{ row }">
      <span class="block text-muted-foreground">{{
        row.lastUsedAt ? dateOf(row.lastUsedAt) : $t('admin.integrations.table.never')
      }}</span>
      <span class="block text-caption leading-4">{{
        $t('admin.integrations.table.expiresOn', {
          date: row.expiresAt ? dateOf(row.expiresAt) : $t('admin.integrations.table.noExpiry'),
        })
      }}</span>
    </template>
    <template #cell-cidrs="{ row }">
      <span class="font-mono text-caption leading-4 break-all">{{
        row.allowedCidrs.join(', ')
      }}</span>
    </template>
    <template #actions="{ row }">
      <RowMenu
        v-if="!row.revokedAt"
        :label="$t('common.table.rowMenu', { name: row.name })"
        :items="menuItems(row)"
      />
    </template>
    <template #empty><slot name="empty" /></template>
  </AdminDataTable>
</template>
