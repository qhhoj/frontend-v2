<script setup lang="ts">
import { computed, ref } from 'vue';
import LanguageLabel from '@/components/language/LanguageLabel.vue';
import QueryState from '@/components/QueryState.vue';
import SkeletonBlock from '@/components/SkeletonBlock.vue';
import Card from '@/components/ui/Card.vue';
import Chip from '@/components/ui/Chip.vue';
import Disclosure from '@/components/ui/Disclosure.vue';
import ProgressBar from '@/components/ui/ProgressBar.vue';
import StatGrid from '@/components/ui/StatGrid.vue';
import type { StatItem } from '@/components/ui/StatGrid.vue';
import { formatNumber } from '@/lib/format';
import { formatAgo } from '@/lib/format-date';
import { useNow } from '@/lib/use-now';
import { useLocaleStore } from '@/stores/locale.store';
import { usePermissions } from '@/stores/use-permissions';
import { useI18n } from 'vue-i18n';
import { ADMIN_SCREENS, adminRouteName } from '../admin-screens';
import { priorityKey, queueAlerts } from './queue-health';
import { JUDGE_POLL_MS, useJudgeQueueQuery } from './queue.queries';

/** Legacy judge status page, folded behind one line: what waits, at which priority, and whether a judge can drain it. */
const { data, isPending, error, refetch } = useJudgeQueueQuery();
const { t } = useI18n();
const locale = useLocaleStore();
/** The judges screen and the submission list need different permissions: link only for staff who can open the list. */
const { canAny } = usePermissions();
const canOpenList = computed(() => canAny(ADMIN_SCREENS.submissions.permission));
const now = useNow(JUDGE_POLL_MS);
const alerts = computed(() => (data.value ? queueAlerts(data.value, now.value) : []));
const isOpen = ref(false);
const stats = computed<StatItem[]>(() => {
  const queue = data.value;
  if (!queue) return [];
  return [
    { label: t('admin.judges.queue.queued'), value: queue.queued },
    { label: t('admin.judges.queue.processing'), value: queue.processing },
    { label: t('admin.judges.queue.grading'), value: queue.grading },
    {
      label: t('admin.judges.queue.oldest'),
      value: queue.oldestQueuedSince
        ? formatAgo(queue.oldestQueuedSince, now.value, locale.locale)
        : '—',
    },
  ];
});
const largest = computed(() =>
  Math.max(1, ...(data.value?.byPriority ?? []).map((row) => row.count)),
);
</script>

<template>
  <Card data-testid="judge-queue" variant="flat" padding="sm">
    <Disclosure
      v-model:open="isOpen"
      :label="$t('admin.judges.queue.title')"
      :count="data?.queued ?? null"
    >
      <template #summary>
        <Chip v-if="alerts.length" tone="danger" size="sm">
          {{ $t('admin.judges.queue.alertCount', alerts.length) }}
        </Chip>
      </template>
      <QueryState :loading="isPending" :error="error" @retry="refetch()">
        <template #skeleton>
          <SkeletonBlock class="h-16 w-full" />
        </template>
        <div class="flex flex-col gap-4">
          <StatGrid :items="stats" :cols="4" animated />
          <ul v-if="alerts.length" role="alert" class="flex flex-col gap-2">
            <li
              v-for="alert in alerts"
              :key="alert.kind + alert.subject"
              class="rounded-row bg-destructive-bg p-3 text-sm text-destructive"
            >
              {{
                $t(`admin.judges.queue.alerts.${alert.kind}`, {
                  subject: alert.subject,
                  count: alert.count,
                })
              }}
            </li>
          </ul>
          <div v-if="data" class="grid gap-5 md:grid-cols-2">
            <section aria-labelledby="queue-priority">
              <h3 id="queue-priority" class="mb-2 text-sm font-semibold">
                {{ $t('admin.judges.queue.byPriority') }}
              </h3>
              <p v-if="!data.byPriority.length" class="text-sm text-muted-foreground">
                {{ $t('admin.judges.queue.empty') }}
              </p>
              <ul class="flex flex-col gap-2 text-sm">
                <li v-for="row in data.byPriority" :key="row.priority" class="flex flex-col gap-1">
                  <span class="flex justify-between gap-3">
                    <span>{{
                      $t(`admin.judges.queue.priority.${priorityKey(row.priority)}`)
                    }}</span>
                    <span class="font-mono">{{ formatNumber(row.count, locale.locale) }}</span>
                  </span>
                  <ProgressBar
                    :value="row.count"
                    :max="largest"
                    :label="$t(`admin.judges.queue.priority.${priorityKey(row.priority)}`)"
                  />
                </li>
              </ul>
            </section>
            <section aria-labelledby="queue-language">
              <h3 id="queue-language" class="mb-2 text-sm font-semibold">
                {{ $t('admin.judges.queue.byLanguage') }}
              </h3>
              <p v-if="!data.byLanguage.length" class="text-sm text-muted-foreground">
                {{ $t('admin.judges.queue.empty') }}
              </p>
              <ul class="flex flex-col divide-y divide-border text-sm">
                <li
                  v-for="row in data.byLanguage"
                  :key="row.id"
                  class="flex justify-between gap-3 py-1.5"
                >
                  <LanguageLabel :language="{ key: row.key, name: row.name ?? row.id }" />
                  <span class="flex gap-3">
                    <span class="font-mono">{{ formatNumber(row.count, locale.locale) }}</span>
                    <span
                      :class="
                        row.onlineJudges === 0
                          ? 'font-semibold text-destructive'
                          : 'text-muted-foreground'
                      "
                    >
                      {{ $t('admin.judges.queue.judgesOnline', { count: row.onlineJudges }) }}
                    </span>
                  </span>
                </li>
              </ul>
            </section>
          </div>
          <RouterLink
            v-if="canOpenList"
            :to="{ name: adminRouteName('submissions'), query: { status: 'QU' } }"
            class="text-sm font-semibold text-primary-text underline"
          >
            {{ $t('admin.judges.queue.openQueued') }}
          </RouterLink>
        </div>
      </QueryState>
    </Disclosure>
  </Card>
</template>
