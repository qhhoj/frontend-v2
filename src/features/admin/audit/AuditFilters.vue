<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import SelectField from '@/components/ui/SelectField.vue';
import { viewerTimeZone } from '@/lib/format-date';
import AdminField from '../ui/AdminField.vue';
import AdminDateTimeField from '../ui/form/AdminDateTimeField.vue';
import AdminFilterBar from '../ui/table/AdminFilterBar.vue';
import type { ActiveFilter } from '../ui/table/AdminFilterBar.vue';
import { AUDIT_TYPES, dayOfInstant, dayStartInstant } from './audit';
import type { AuditFilter, AuditType } from './audit';

/**
 * The log's filter row: the actor (an exact username) is the search box, and the kind and the day range sit in the "Bộ lọc"
 * panel. Every active filter shows as a removable chip. The change is written to the URL by the host; nothing is applied by a button.
 */
const props = defineProps<{ filter: AuditFilter }>();
const emit = defineEmits<{ change: [filter: AuditFilter] }>();
const { t } = useI18n();

const change = (patch: Partial<AuditFilter>) => emit('change', { ...props.filter, ...patch });
const actor = computed({
  get: () => props.filter.actor,
  set: (text: string) => change({ actor: text.trim() }),
});
const type = computed({
  get: () => props.filter.type,
  set: (value: string | number | undefined) => change({ type: (value ?? '') as AuditType | '' }),
});
const typeOptions = computed(() =>
  AUDIT_TYPES.map((kind) => ({ type: kind, label: t(`admin.audit.types.${kind}`) })),
);
/** The day range is read in the viewer's calendar (`toAuditRequest`), so the date boxes show that zone. */
const zone = viewerTimeZone();
const isRangeInverted = computed(
  () => props.filter.from !== '' && props.filter.to !== '' && props.filter.from > props.filter.to,
);
const dayText = (day: string) => day.split('-').reverse().join('/');
/** The kind and the two days are the panel's filters; the actor is the search box. */
const chips = computed<ActiveFilter[]>(() => [
  ...(props.filter.type
    ? [
        {
          key: 'type',
          label: `${t('admin.audit.filters.type')}: ${t(`admin.audit.types.${props.filter.type}`)}`,
        },
      ]
    : []),
  ...(props.filter.from
    ? [{ key: 'from', label: `${t('admin.audit.filters.from')} ${dayText(props.filter.from)}` }]
    : []),
  ...(props.filter.to
    ? [{ key: 'to', label: `${t('admin.audit.filters.to')} ${dayText(props.filter.to)}` }]
    : []),
]);
/** One change; the actor box follows the URL back to empty. */
const removeChip = (key: string) => change({ [key]: '' });
const clearAll = () => emit('change', { actor: '', type: '', from: '', to: '' });
</script>

<template>
  <AdminFilterBar
    v-model:search="actor"
    :search-label="$t('admin.audit.filters.actor')"
    :chips="chips"
    :filter-count="chips.length"
    @remove="removeChip"
    @clear-all="clearAll"
  >
    <template #filters>
      <AdminField v-slot="{ id }" :label="$t('admin.audit.filters.type')">
        <SelectField :id="id" v-model="type">
          <option value="">{{ $t('admin.audit.filters.anyType') }}</option>
          <option v-for="option in typeOptions" :key="option.type" :value="option.type">
            {{ option.label }}
          </option>
        </SelectField>
      </AdminField>
      <AdminDateTimeField
        :model-value="dayStartInstant(filter.from, zone)"
        :label="$t('admin.audit.filters.from')"
        :time-zone="zone"
        date-only
        @update:model-value="change({ from: dayOfInstant($event, zone) })"
      />
      <AdminDateTimeField
        :model-value="dayStartInstant(filter.to, zone)"
        :label="$t('admin.audit.filters.to')"
        :time-zone="zone"
        :error="isRangeInverted ? $t('admin.audit.filters.rangeInverted') : undefined"
        date-only
        @update:model-value="change({ to: dayOfInstant($event, zone) })"
      />
    </template>
  </AdminFilterBar>
</template>
