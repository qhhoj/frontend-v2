<script setup lang="ts">
import { computed } from 'vue';
import type { Language } from '@/api/types/problems';
import LanguageLabel from '@/components/language/LanguageLabel.vue';
import { languageById } from '@/components/language/language-by-id';
import { SUBMISSION_RESULT_CODES } from '@/api/types/submissions';
import AppButton from '@/components/ui/AppButton.vue';
import Card from '@/components/ui/Card.vue';
import Chip from '@/components/ui/Chip.vue';
import FormField from '@/components/ui/FormField.vue';
import TextInput from '@/components/ui/TextInput.vue';
import AdminSwitch from '../ui/AdminSwitch.vue';
import AdminDateTimeField from '../ui/form/AdminDateTimeField.vue';
import AdminNotice from '../ui/feedback/AdminNotice.vue';
import { needsPermissionText } from '../ui/permission-text';
import type { FieldErrors } from '../ui/admin-errors';
import { RESULT_PRESETS, isSiteWide } from './rejudge-filter';
import type { RejudgeFilter, ResultPreset } from './rejudge-filter';

/**
 * The batch's scope in three cards: who and what (codes, user, judge, dates), which languages and results, and the lock
 * option. The verdicts and languages are toggle chips (`Chip pressed`); the actions live in the page's summary bar.
 */
const props = defineProps<{ languages: Language[]; errors: FieldErrors }>();
const filter = defineModel<RejudgeFilter>('filter', { required: true });

type TextField = 'problem' | 'contest' | 'user' | 'judgedOn';
type DateField = 'dateFrom' | 'dateTo';
const TEXT_PAIRS: [TextField, TextField][] = [
  ['problem', 'contest'],
  ['user', 'judgedOn'],
];
const DATE_FIELDS: DateField[] = ['dateFrom', 'dateTo'];
const PRESETS = Object.keys(RESULT_PRESETS) as ResultPreset[];
const keyOfLanguage = (id: string) => languageById(props.languages, id)?.key ?? null;
const siteWide = computed(() => isSiteWide(filter.value));
const applyPreset = (preset: ResultPreset) => {
  filter.value.results = [...RESULT_PRESETS[preset]];
};
/** A chip press adds or removes its value in place (the filter is the page's one object). */
function toggle<Item>(list: Item[], value: Item) {
  const index = list.indexOf(value);
  if (index === -1) list.push(value);
  else list.splice(index, 1);
}
</script>

<template>
  <div class="flex max-w-(--qa-form) flex-col gap-6">
    <Card :title="$t('admin.rejudge.filter.title')" padding="md">
      <div class="flex flex-col gap-5">
        <div v-for="pair in TEXT_PAIRS" :key="pair[0]" class="grid gap-5 sm:grid-cols-2">
          <FormField
            v-for="field in pair"
            :key="field"
            :label="$t(`admin.rejudge.filter.${field}`)"
            :hint="$t(`admin.rejudge.filter.${field}Hint`)"
            :error="errors[field]"
            :input-id="`rejudge-${field}`"
          >
            <TextInput v-model="filter[field]" type="text" autocomplete="off" />
          </FormField>
        </div>
        <AdminNotice
          v-if="siteWide"
          tone="caution"
          :title="
            $t('admin.rejudge.filter.siteWide', {
              permission: needsPermissionText('judge.edit_all_problem'),
            })
          "
        />
        <div class="grid gap-5 sm:grid-cols-2">
          <AdminDateTimeField
            v-for="field in DATE_FIELDS"
            :key="field"
            v-model="filter[field]"
            :label="$t(`admin.rejudge.filter.${field}`)"
            :error="errors[field]"
            :input-id="`rejudge-${field}`"
          />
        </div>
      </div>
    </Card>

    <Card
      :title="$t('admin.rejudge.filter.languages')"
      :lead="$t('admin.rejudge.filter.languagesHint')"
      padding="md"
    >
      <div class="flex flex-col gap-5">
        <p v-if="errors.languages" class="m-0 text-sm text-destructive">{{ errors.languages }}</p>
        <div
          class="flex flex-wrap gap-2"
          role="group"
          :aria-label="$t('admin.rejudge.filter.languages')"
        >
          <Chip
            v-for="language in languages"
            :key="language.id"
            size="md"
            :pressed="filter.languageIds.includes(language.id)"
            @click="toggle(filter.languageIds, language.id)"
          >
            <LanguageLabel :language="{ key: keyOfLanguage(language.id), name: language.name }" />
          </Chip>
        </div>
        <div class="flex flex-col gap-3">
          <div class="flex flex-col gap-1">
            <h3 class="m-0 text-sm font-semibold">{{ $t('admin.rejudge.filter.results') }}</h3>
            <p class="m-0 text-meta text-muted-foreground">
              {{ $t('admin.rejudge.filter.resultsHint') }}
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-2 text-sm">
            <span class="text-muted-foreground">{{ $t('admin.rejudge.filter.presets') }}</span>
            <AppButton
              v-for="preset in PRESETS"
              :key="preset"
              size="sm"
              @click="applyPreset(preset)"
            >
              {{ $t(`admin.rejudge.presets.${preset}`) }}
            </AppButton>
          </div>
          <div
            class="flex flex-wrap gap-2"
            role="group"
            :aria-label="$t('admin.rejudge.filter.results')"
          >
            <Chip
              v-for="code in SUBMISSION_RESULT_CODES"
              :key="code"
              size="md"
              class="font-mono"
              :title="$t(`verdicts.${code}`)"
              :pressed="filter.results.includes(code)"
              @click="toggle(filter.results, code)"
            >
              {{ code }}<span class="sr-only">{{ $t(`verdicts.${code}`) }}</span>
            </Chip>
          </div>
        </div>
      </div>
    </Card>

    <Card padding="md">
      <div class="flex flex-col gap-3">
        <AdminSwitch
          v-model="filter.force"
          :label="$t('admin.rejudge.filter.force')"
          :description="$t('admin.rejudge.filter.forceHint')"
        />
        <p class="m-0 text-sm text-muted-foreground">{{ $t('admin.rejudge.filter.lockedNote') }}</p>
      </div>
    </Card>
  </div>
</template>
