<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import Card from '@/components/ui/Card.vue';
import AdminUserLabel from '../ui/AdminUserLabel.vue';
import { shortId } from '../ui/short-id';
import VerdictBadge from '@/components/VerdictBadge.vue';
import { formatNumber } from '@/lib/format';
import { formatDate } from '@/lib/format-date';
import { SITE_TIME_ZONE } from '@/lib/site-time';
import { useLocaleStore } from '@/stores/locale.store';
import type { PairDetailSide } from '@/api/types/similarity';
import { isDeletedSide, lineIdOf, sourceLines, verdictOfResult } from './similarity-pairs';

/** One side of the pair: its name and facts, then its code with the matched lines marked. */
const props = defineProps<{
  side: 'left' | 'right';
  source: PairDetailSide;
  /** Line number (1-based) to the index of the fragment that covers it. */
  fragmentOf: Map<number, number>;
}>();

const { t } = useI18n();
const locale = useLocaleStore();
const lines = computed(() => sourceLines(props.source.source));
const verdict = computed(() => verdictOfResult(props.source.result));
/** Points as stored (3 decimals): the side has no problem points to cap against, so it is never rounded up to them. */
const STORED_POINT_DIGITS = 3;
const isDeleted = computed(() => isDeletedSide(props.source));
const factsText = computed(() => {
  const parts: string[] = [];
  if (props.source.points !== null) {
    parts.push(
      t('admin.similarity.pair.pane.points', {
        points: formatNumber(props.source.points, locale.locale, STORED_POINT_DIGITS),
      }),
    );
  }
  if (props.source.date !== null)
    parts.push(
      formatDate(props.source.date, 'datetime', locale.locale, { timeZone: SITE_TIME_ZONE }),
    );
  return parts.join(' · ');
});
/** Fragments alternate between two background tokens, so neighbours read apart without colour alone. */
const fragmentClass = (index: number) => (index % 2 === 0 ? 'bg-primary-soft' : 'bg-muted');
/** A matched line takes its fragment's background (a tint, never a side bar); an unmatched line has no class. */
const lineClass = (line: number): string => {
  const fragment = props.fragmentOf.get(line);
  return fragment === undefined ? '' : fragmentClass(fragment);
};
</script>

<template>
  <Card padding="md" class="flex min-w-0 flex-col gap-3">
    <header class="flex flex-wrap items-center gap-2">
      <AdminUserLabel :username="source.username" :size="28" />
      <VerdictBadge v-if="verdict" :verdict="verdict" size="sm" />
      <span class="text-sm text-muted-foreground">{{ factsText }}</span>
      <RouterLink
        :to="`/submissions/${source.submissionId}`"
        class="font-mono text-caption leading-4 underline min-h-(--qh-control) inline-flex items-center"
      >
        {{ shortId(source.submissionId) }}
      </RouterLink>
    </header>
    <p v-if="isDeleted" class="text-sm text-muted-foreground">
      {{ $t('admin.similarity.pair.pane.deleted') }}
    </p>
    <div
      v-else
      role="region"
      tabindex="0"
      :aria-label="
        $t('admin.similarity.pair.pane.code', { side: $t(`admin.similarity.pair.pane.${side}`) })
      "
      class="max-h-[70vh] overflow-auto font-mono text-sm"
    >
      <ol class="font-mono text-sm">
        <li
          v-for="(text, index) in lines"
          :id="lineIdOf(side, index + 1)"
          :key="index"
          :data-fragment="fragmentOf.get(index + 1)"
          class="flex gap-3 whitespace-pre"
          :class="lineClass(index + 1)"
        >
          <span
            aria-hidden="true"
            class="w-10 shrink-0 text-right text-muted-foreground select-none"
            >{{ index + 1 }}</span
          >
          <span>{{ text }}</span>
        </li>
      </ol>
    </div>
  </Card>
</template>
