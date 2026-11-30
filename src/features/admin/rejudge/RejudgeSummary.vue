<script setup lang="ts">
import { RotateCw } from 'lucide-vue-next';
import { computed } from 'vue';
import type { Language } from '@/api/types/problems';
import AppButton from '@/components/ui/AppButton.vue';
import Disclosure from '@/components/ui/Disclosure.vue';
import AdminStatus from '../ui/AdminStatus.vue';
import QueuedProgress from './QueuedProgress.vue';
import type { RejudgeFilter } from './rejudge-filter';
import { describeRejudgeFilter } from './rejudge-filter';
import type { RejudgeOutcome } from './use-bulk-rejudge';

/**
 * The page's sticky footer: the last result (when there is one), "Bộ lọc đã chọn" as a one-line summary that opens into the
 * full list, and the three actions, the batch's one primary right-most. It replaces the old side rail.
 */
const props = defineProps<{
  filter: RejudgeFilter;
  languages: Language[];
  outcome: RejudgeOutcome | null;
}>();
defineEmits<{ rejudge: []; rescore: []; reset: [] }>();
const text = computed(() => describeRejudgeFilter(props.filter, props.languages));
const ROW_KEYS = [
  'scope',
  'user',
  'judge',
  'from',
  'to',
  'languages',
  'results',
  'locked',
] as const;
</script>

<template>
  <div
    class="sticky bottom-0 z-sticky -mx-1 flex max-w-(--qa-form) flex-col gap-2 rounded-card border border-border bg-card p-3 shadow-float"
  >
    <section v-if="outcome" class="flex flex-col gap-2" aria-labelledby="rejudge-outcome-title">
      <h2 id="rejudge-outcome-title" class="sr-only">
        {{ $t('admin.rejudge.summary.lastResult') }}
      </h2>
      <AdminStatus :kind="outcome.kind" :text="outcome.text" :data-placement="outcome.kind" />
      <QueuedProgress v-if="outcome.kind === 'done' && outcome.query" :query="outcome.query" />
    </section>
    <Disclosure :label="$t('admin.rejudge.summary.title')">
      <template #summary>
        <span class="min-w-0 truncate text-sm font-normal text-muted-foreground">
          {{ text.scope }} · {{ text.languages }} · {{ text.results }}
        </span>
      </template>
      <dl class="m-0 grid grid-cols-[max-content_minmax(0,1fr)] gap-x-4 gap-y-1.5 text-sm">
        <template v-for="key in ROW_KEYS" :key="key">
          <dt class="text-muted-foreground">{{ $t(`admin.rejudge.summary.${key}`) }}</dt>
          <dd class="m-0 min-w-0 font-medium break-words">{{ text[key] }}</dd>
        </template>
      </dl>
      <p class="mt-2 mb-0 text-meta text-muted-foreground">
        {{ $t('admin.rejudge.summary.countNote') }}
      </p>
    </Disclosure>
    <div class="flex flex-wrap justify-end gap-2">
      <AppButton tone="ghost" @click="$emit('reset')">
        {{ $t('admin.rejudge.filter.reset') }}
      </AppButton>
      <AppButton @click="$emit('rescore')">{{ $t('common.rescore') }}</AppButton>
      <AppButton tone="primary" @click="$emit('rejudge')">
        <template #icon><RotateCw aria-hidden="true" class="size-4" /></template>
        {{ $t('admin.rejudge.filter.submit') }}
      </AppButton>
    </div>
  </div>
</template>
