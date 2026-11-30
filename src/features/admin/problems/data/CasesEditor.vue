<script setup lang="ts">
import { computed } from 'vue';
import { translate } from '@/i18n';
import type { ProblemData } from '@/api/types/problem-data';
import { Plus } from 'lucide-vue-next';
import ScrollRegion from '@/components/ScrollRegion.vue';
import { buttonClass } from '../../ui/controls';
import AdminFormSection from '../../ui/form/AdminFormSection.vue';
import CaseRow from './CaseRow.vue';
import CasesAutofill from './CasesAutofill.vue';
import {
  addBatch,
  addCase,
  caseCount,
  listWarnings,
  MASS_TESTCASE_LIMIT,
  moveCase,
  removeCase,
} from './test-cases';
import type { KeyedCase, ListWarning } from './test-cases';
import type { FieldErrors } from '../../ui/admin-errors';

const cases = defineModel<KeyedCase[]>({ required: true });
const props = defineProps<{
  data: ProblemData;
  errors: FieldErrors;
  /** The problem's points: the default total the zip autofill splits across its tests. */
  problemPoints?: number | null;
}>();
const emit = defineEmits<{ invalid: [key: number, isInvalid: boolean] }>();

const warnings = computed(() => listWarnings({ cases: cases.value }, props.data));
const isOverSoft = computed(() => warnings.value.some((warning) => warning.kind === 'over-soft'));
const isOverMax = computed(() => warnings.value.some((warning) => warning.kind === 'over-max'));
const countLine = computed(() => {
  const count = caseCount(cases.value);
  return isOverSoft.value
    ? translate('admin.problems.data.cases.countOver', { count, soft: props.data.limits.softCases })
    : translate('admin.problems.data.cases.count', { count });
});

function warningTextOf(warning: ListWarning): string {
  if (warning.kind === 'missing-file')
    return translate('admin.problems.data.cases.warnings.missingFile', {
      file: warning.file ?? '',
    });
  if (warning.kind === 'unclosed-batch')
    return translate('admin.problems.data.cases.warnings.unclosedBatch');
  return translate('admin.problems.data.cases.warnings.strayEnd');
}
/** A row's messages: its list warnings, then the refusals its fields would get from the backend. */
const messagesAt = (index: number) => {
  const prefix = `cases.${index}.`;
  const rowErrors = Object.entries(props.errors)
    .filter(([key]) => key.startsWith(prefix))
    .map(([, text]) => text);
  return [
    ...warnings.value.filter((warning) => warning.index === index).map(warningTextOf),
    ...rowErrors,
  ];
};

const HEAD = 'border-b border-border px-2 py-2 whitespace-nowrap';

function move(index: number, offset: -1 | 1) {
  cases.value = moveCase(cases.value, index, offset);
}

/** A removed row's args box goes with it: it must not keep the list from saving. */
function remove(index: number) {
  emit('invalid', cases.value[index]!.key, false);
  cases.value = removeCase(cases.value, index);
}
</script>

<template>
  <AdminFormSection
    :title="$t('admin.problems.data.cases.title')"
    :description="countLine"
    :columns="1"
  >
    <p v-if="isOverMax" role="alert" class="text-sm text-destructive">
      {{ $t('admin.problems.data.cases.overMax', { max: data.limits.maxCases }) }}
    </p>
    <p v-if="errors.cases" role="alert" class="text-sm text-destructive">{{ errors.cases }}</p>
    <p
      v-if="data.limits.maxCases < MASS_TESTCASE_LIMIT"
      class="text-caption leading-4 text-muted-foreground"
    >
      {{
        $t('admin.problems.data.cases.hardLimit', {
          max: MASS_TESTCASE_LIMIT,
          permission: $t('admin.permissions.judge.create_mass_testcases'),
        })
      }}
    </p>
    <datalist id="archive-files">
      <option v-for="file in data.archiveFiles" :key="file" :value="file" />
    </datalist>
    <ScrollRegion class="min-w-0" :label="$t('admin.problems.data.cases.title')" no-hint>
      <table class="w-full min-w-[52rem] border-separate border-spacing-0 text-sm">
        <caption class="sr-only">
          {{
            $t('admin.problems.data.cases.title')
          }}
        </caption>
        <thead>
          <tr class="text-left text-caption leading-4 font-semibold text-muted-foreground">
            <th scope="col" :class="[HEAD, 'sticky left-0 z-10 bg-card']">
              {{ $t('admin.problems.data.cases.columns.order') }}
            </th>
            <th scope="col" :class="HEAD">{{ $t('admin.problems.data.cases.columns.type') }}</th>
            <th scope="col" :class="HEAD">
              {{ $t('admin.problems.data.cases.columns.input') }} /
              {{ $t('admin.problems.data.cases.columns.output') }}
            </th>
            <th scope="col" :class="HEAD">{{ $t('admin.problems.data.cases.columns.points') }}</th>
            <th scope="col" :class="HEAD">{{ $t('admin.problems.data.cases.columns.options') }}</th>
            <th scope="col" :class="HEAD"><span class="sr-only">!</span></th>
          </tr>
        </thead>
        <tbody>
          <CaseRow
            v-for="(row, index) in cases"
            :key="row.key"
            :model-value="row"
            :index="index"
            :is-first="index === 0"
            :is-last="index === cases.length - 1"
            :messages="messagesAt(index)"
            @move="move(index, $event)"
            @remove="remove(index)"
            @invalid="emit('invalid', row.key, $event)"
          />
        </tbody>
      </table>
    </ScrollRegion>
    <div class="flex flex-wrap gap-2">
      <CasesAutofill
        v-model="cases"
        :archive-files="data.archiveFiles"
        :problem-points="problemPoints ?? null"
        @invalid="(key, isInvalid) => emit('invalid', key, isInvalid)"
      />
      <button type="button" :class="buttonClass('secondary')" @click="cases = addCase(cases)">
        <Plus aria-hidden="true" class="size-4" :stroke-width="1.75" />
        {{ $t('admin.problems.data.cases.addCase') }}
      </button>
      <button type="button" :class="buttonClass('secondary')" @click="cases = addBatch(cases)">
        <Plus aria-hidden="true" class="size-4" :stroke-width="1.75" />
        {{ $t('admin.problems.data.cases.addBatch') }}
      </button>
    </div>
    <p class="text-caption leading-4 text-muted-foreground">
      {{ $t('admin.problems.data.cases.legend') }}
    </p>
  </AdminFormSection>
</template>
