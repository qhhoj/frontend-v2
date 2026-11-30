<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import LanguageIcon from '@/components/language/LanguageIcon.vue';
import Chip from '@/components/ui/Chip.vue';
import DataTable from '@/components/ui/DataTable.vue';
import type { DataTableColumn } from '@/components/ui/DataTableColumns';
import { hasVersionDrift } from './languages';
import type { LanguageRow } from './languages';

/**
 * The languages list: key and name in one cell (the row opens its editor), the extension, and, with the judges loaded
 * (`judgeTotal` not null), one count chip of the judges that run it (warning when one judge carries it, danger when none is
 * online) with the judges behind it. Below 768 px each language is a card.
 */
const props = defineProps<{ rows: LanguageRow[]; judgeTotal: number | null; canEdit: boolean }>();
const { t } = useI18n();

const columns = computed<DataTableColumn[]>(() => [
  { key: 'key', label: t('admin.languages.table.language'), priority: 'primary' },
  { key: 'extension', label: t('admin.languages.table.extension'), priority: 'secondary' },
  ...(props.judgeTotal === null
    ? []
    : ([
        { key: 'coverage', label: t('admin.languages.table.coverage'), priority: 'badge' },
        { key: 'versions', label: t('admin.languages.table.versions'), priority: 'meta' },
      ] satisfies DataTableColumn[])),
]);
const coverageTone = (row: LanguageRow) => {
  if (!row.onlineJudges?.length) return 'danger';
  return row.onlineJudges.length === 1 ? 'warning' : 'success';
};
</script>

<template>
  <DataTable
    density="compact"
    :stack-below="768"
    :columns="columns"
    :rows="rows"
    :row-key="(row) => row.key"
    :row-label="(row) => row.name"
    :row-to="
      canEdit ? (row) => ({ name: 'admin-languageEdit', params: { key: row.key } }) : undefined
    "
    :label="$t('admin.languages.table.caption')"
  >
    <template #cell-key="{ row }">
      <span class="flex flex-wrap items-center gap-x-2 gap-y-0.5">
        <LanguageIcon :language-key="row.key" />
        <span class="font-semibold">{{ row.name }}</span>
        <span class="font-mono text-caption text-muted-foreground">{{ row.key }}</span>
        <Chip v-if="row.includeInProblem" size="sm" tone="accent">
          {{ $t('admin.languages.table.inProblemChip') }}
        </Chip>
        <Chip v-if="row.fileOnly" size="sm">{{ $t('admin.languages.table.fileOnly') }}</Chip>
      </span>
    </template>
    <template #cell-extension="{ row }">
      <span class="font-mono">.{{ row.extension }}</span>
    </template>
    <template #cell-coverage="{ row }">
      <span class="inline-flex flex-wrap items-center gap-2">
        <Chip :tone="coverageTone(row)" size="sm">
          {{
            $t('admin.languages.table.judgesCount', {
              count: row.judges?.length ?? 0,
              total: judgeTotal,
            })
          }}
        </Chip>
        <span class="text-caption whitespace-nowrap text-muted-foreground">
          {{ $t('admin.languages.table.onlineCount', { count: row.onlineJudges?.length ?? 0 }) }}
        </span>
        <Chip v-if="hasVersionDrift(row)" size="sm" tone="warning">
          {{ $t('admin.languages.table.versionDrift') }}
        </Chip>
      </span>
    </template>
    <template #cell-versions="{ row }">
      <details v-if="row.versions?.length" class="py-1.5">
        <summary class="w-fit cursor-pointer whitespace-nowrap text-primary-text">
          {{ $t('admin.languages.table.showJudges') }}
        </summary>
        <ul class="mt-1 font-mono text-caption leading-4">
          <li v-for="version in row.versions" :key="version.judge">
            <RouterLink :to="{ name: 'admin-judges' }" class="hover:underline">{{
              version.judge
            }}</RouterLink>
            <span class="text-muted-foreground"> · {{ version.runtime }}</span>
          </li>
        </ul>
      </details>
      <span v-else class="text-muted-foreground">—</span>
    </template>
    <template #empty><slot name="empty" /></template>
    <template #footer>
      <slot name="footer" />
    </template>
  </DataTable>
</template>
