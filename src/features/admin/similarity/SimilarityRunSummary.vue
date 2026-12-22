<script setup lang="ts">
import { computed } from 'vue';
import Card from '@/components/ui/Card.vue';
import Notice from '@/components/ui/Notice.vue';
import { formatNumber } from '@/lib/format';
import { formatDate } from '@/lib/format-date';
import { SITE_TIME_ZONE } from '@/lib/site-time';
import { translate } from '@/i18n';
import { useLocaleStore } from '@/stores/locale.store';
import type { SimilarityRun } from '@/api/types/similarity';
import { shortId } from '../ui/short-id';
import { runStatusText } from './run-text';
import SimilarityGroupsTable from './SimilarityGroupsTable.vue';
import { totalPairs, truncatedGroups } from './similarity-runs';

const props = defineProps<{ run: SimilarityRun }>();
const locale = useLocaleStore();
const pairs = computed(() => totalPairs(props.run));
const hasFailedGroup = computed(() => props.run.groups.some((group) => group.failed));
const count = (value: number) => formatNumber(value, locale.locale);
const instantOrNotYet = (instant: string | null) =>
  instant
    ? formatDate(instant, 'datetime', locale.locale, { timeZone: SITE_TIME_ZONE })
    : translate('admin.similarity.summary.notYet');
</script>

<template>
  <section data-testid="run-summary">
    <Card
      as="div"
      variant="flat"
      padding="md"
      :title="$t('admin.similarity.summary.heading', { id: shortId(run.id) })"
      class="flex flex-col gap-5"
    >
      <dl class="grid gap-4 sm:grid-cols-2">
        <div>
          <dt class="text-sm text-muted-foreground">
            {{ $t('admin.similarity.runs.columns.status') }}
          </dt>
          <dd class="font-semibold">{{ runStatusText(run) }}</dd>
        </div>
        <div>
          <dt class="text-sm text-muted-foreground">
            {{ $t('admin.similarity.summary.startedAt') }}
          </dt>
          <dd class="font-semibold">{{ instantOrNotYet(run.startedAt) }}</dd>
        </div>
        <div>
          <dt class="text-sm text-muted-foreground">
            {{ $t('admin.similarity.summary.finishedAt') }}
          </dt>
          <dd class="font-semibold">{{ instantOrNotYet(run.finishedAt) }}</dd>
        </div>
        <div>
          <dt class="text-sm text-muted-foreground">
            {{ $t('admin.similarity.summary.threshold') }}
          </dt>
          <dd class="font-semibold">{{ run.limits.minPercent }}%</dd>
        </div>
        <div class="sm:col-span-2">
          <dt class="text-sm text-muted-foreground">{{ $t('admin.similarity.summary.limits') }}</dt>
          <dd class="font-semibold">
            {{
              $t('admin.similarity.summary.limitsValue', {
                pairs: count(run.limits.maxPairs),
                submissions: count(run.limits.maxSubmissions),
              })
            }}
          </dd>
        </div>
      </dl>
      <Notice
        v-for="group in truncatedGroups(run)"
        :key="group.problemId + group.language"
        tone="warning"
      >
        {{
          $t('admin.similarity.summary.truncated', {
            code: group.problemCode,
            language: group.language,
            count: count(group.submissionCount),
            compared: count(group.comparedCount),
          })
        }}
      </Notice>
      <Notice v-if="hasFailedGroup" tone="warning">
        {{ $t('admin.similarity.summary.someFailed') }}
      </Notice>
      <SimilarityGroupsTable :groups="run.groups" />
      <div v-if="run.unsupported.length" class="flex flex-col gap-2">
        <h3 class="text-sm font-semibold">{{ $t('admin.similarity.summary.unsupported') }}</h3>
        <ul class="flex flex-wrap gap-2">
          <li
            v-for="entry in run.unsupported"
            :key="entry.language"
            class="rounded-pill bg-card px-3 py-1 text-sm"
          >
            {{
              $t('admin.similarity.summary.unsupportedChip', {
                language: entry.language,
                count: count(entry.submissionCount),
              })
            }}
          </li>
        </ul>
      </div>
      <RouterLink
        v-if="pairs !== null"
        :to="{ name: 'admin-similarityPairs', params: { runId: run.id } }"
        class="inline-flex min-h-(--qh-control) items-center font-semibold underline"
      >
        {{ $t('admin.similarity.summary.viewPairs', { count: count(pairs) }) }}
      </RouterLink>
    </Card>
  </section>
</template>
