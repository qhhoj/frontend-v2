<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRoute } from 'vue-router';
import { Check, Eye, X } from '@lucide/vue';
import type { ShareReport, ShareReportOutcome, ShareReportQueue } from '@/api/types/shares';
import type { ChipTone } from '@/components/ui/Chip.vue';
import UserLink from '@/components/UserLink.vue';
import { useSettleShareReports, useShareReportsQuery } from '@/features/shares/shares.queries';
import { formatDate } from '@/lib/format-date';
import { pageFromQuery } from '@/lib/paging';
import { useLocaleStore } from '@/stores/locale.store';
import AdminBit from '../shell/AdminBit.vue';
import Chip from '@/components/ui/Chip.vue';
import DataTable from '@/components/ui/DataTable.vue';
import type { DataTableColumn } from '@/components/ui/DataTableColumns';
import PageHeader from '@/components/ui/PageHeader.vue';
import { navCrumbsOf } from '../shell/admin-nav';
import { ROW_CUE_CLASSES } from '@/lib/row-cue';
import RowMenu from '@/components/ui/RowMenu.vue';
import { useToast } from '@/components/ui/use-toast';
import AdminFilterTabs from '../ui/AdminFilterTabs.vue';
import type { AdminFilterTab } from '../ui/AdminFilterTabs.vue';
import { adminRouteName } from '../admin-screens';

/**
 * The queue of reported shares (`judge.manage_share`): open reports newest first; a report is
 * settled as acted on or dismissed.
 */
const { t } = useI18n();
const route = useRoute();
const locale = useLocaleStore();
const crumbs = computed(() => navCrumbsOf(route.path, t));
const toast = useToast();
const status = computed<ShareReportQueue>(() =>
  route.query.status === 'settled' ? 'settled' : 'open',
);
const page = computed(() => pageFromQuery(route.query.page));
const { data, isPending, error, refetch } = useShareReportsQuery(page, status);
const reports = computed(() => data.value?.items ?? []);
const settle = useSettleShareReports();

const tabs = computed<AdminFilterTab[]>(() => [
  {
    key: 'open',
    label: t('share.reports.tabs.open'),
    to: { name: adminRouteName('shareReports') },
  },
  {
    key: 'settled',
    label: t('share.reports.tabs.settled'),
    to: { name: adminRouteName('shareReports'), query: { status: 'settled' } },
  },
]);
const columns = computed<DataTableColumn[]>(() => [
  { key: 'share', label: t('share.reports.table.share'), priority: 'primary' },
  { key: 'reason', label: t('share.reports.table.reason') },
  { key: 'status', label: t('share.reports.table.status'), priority: 'badge' },
  { key: 'note', label: t('share.reports.table.note'), cellClass: 'max-w-64 truncate' },
  { key: 'reporter', label: t('share.reports.table.reporter'), priority: 'meta' },
  { key: 'createdAt', label: t('share.reports.table.createdAt'), priority: 'meta' },
]);

async function settleReport(report: ShareReport, outcome: ShareReportOutcome) {
  try {
    await settle.mutateAsync({ code: report.code, outcome });
    toast.show({ text: t(`share.reports.settled.${outcome}`) });
  } catch {
    toast.show({ text: t('share.reports.settleFailed'), tone: 'danger' });
  }
}
const menuItems = (report: ShareReport) => [
  ...(report.share
    ? [
        {
          label: t('share.reports.open'),
          icon: Eye,
          to: { name: 'share', params: { code: report.share.code } },
        },
      ]
    : []),
  ...(report.status === 'open'
    ? [
        {
          label: t('share.reports.resolve'),
          icon: Check,
          run: () => void settleReport(report, 'resolved'),
        },
        {
          label: t('share.reports.dismiss'),
          icon: X,
          run: () => void settleReport(report, 'dismissed'),
        },
      ]
    : []),
];
/** The reason sets the chip's weight: a leaked running-contest solution is the one that cannot wait. */
const REASON_TONES: Record<string, ChipTone> = {
  contest: 'danger',
  abuse: 'warning',
  spam: 'info',
};
const rowAttrs = (report: ShareReport) => ({
  class: report.status === 'open' ? ROW_CUE_CLASSES.warning : undefined,
});
const codeOf = (report: ShareReport) => report.code;
</script>

<template>
  <div class="flex flex-col gap-6">
    <PageHeader
      :crumbs="crumbs"
      :title="$t('admin.shell.screens.shareReports')"
      :lead="$t('share.reports.lead')"
    />
    <AdminFilterTabs :tabs="tabs" :current="status" :label="$t('share.reports.tabs.label')" />
    <DataTable
      data-testid="share-reports-table"
      :pager="data ? { meta: data.meta, label: $t('share.reports.table.pager') } : undefined"
      :columns="columns"
      :rows="reports"
      :row-key="(report) => report.id"
      :row-label="(report) => codeOf(report) || report.id"
      :row-attrs="rowAttrs"
      :label="$t('share.reports.table.caption')"
      :loading="isPending"
      :error="error"
      :skeleton-rows="6"
      @retry="refetch()"
    >
      <template #cell-share="{ row }">
        <RouterLink
          v-if="row.share"
          :to="{ name: 'share', params: { code: row.share.code } }"
          class="font-mono font-semibold text-primary-text hover:underline"
          >/c/{{ row.share.code }}</RouterLink
        >
        <span v-else class="flex flex-col">
          <span class="font-mono font-semibold">/c/{{ row.code }}</span>
          <span class="text-meta text-muted-foreground">{{ $t('share.reports.gone') }}</span>
        </span>
      </template>
      <template #cell-reason="{ row }">
        <Chip :tone="REASON_TONES[row.reason] ?? 'neutral'">
          {{ $t(`share.report.reason.${row.reason}`) }}
        </Chip>
      </template>
      <template #cell-status="{ row }">
        <Chip :tone="row.status === 'open' ? 'warning' : 'neutral'">
          {{ $t(row.status === 'open' ? 'share.reports.tabs.open' : 'share.reports.tabs.settled') }}
        </Chip>
      </template>
      <template #cell-note="{ row }">{{ row.note || '—' }}</template>
      <template #cell-reporter="{ row }">
        <UserLink
          v-if="row.reporter"
          :username="row.reporter.username"
          :rating="row.reporter.rating"
        />
        <span v-else class="text-muted-foreground">—</span>
      </template>
      <template #cell-createdAt="{ row }">
        <span class="whitespace-nowrap text-muted-foreground">{{
          formatDate(row.createdAt, 'datetime', locale.locale)
        }}</span>
      </template>
      <template #actions="{ row }">
        <RowMenu
          :label="$t('common.table.rowMenu', { name: codeOf(row) || row.id })"
          :items="menuItems(row)"
        />
      </template>
      <template #empty>
        <div class="flex flex-col items-center gap-3 p-6 text-center">
          <AdminBit placement="empty" />
          <p>{{ $t('share.reports.empty') }}</p>
        </div>
      </template>
    </DataTable>
  </div>
</template>
