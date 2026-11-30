<script setup lang="ts">
import Card from '@/components/ui/Card.vue';
import { Ghost } from 'lucide-vue-next';
import { computed, useId } from 'vue';
import { useI18n } from 'vue-i18n';
import type { ReplayProblem } from '@/api/types/replay';
import EmptyState from '@/components/EmptyState.vue';
import { formatDuration } from '@/lib/format';
import type { RankingContext } from '@/lib/ranking-cells';
import { feedTextOf } from './replay-timeline';
import type { TimelineEntry } from './replay-timeline';

/** "Vừa xảy ra": the latest events at the clock. Not a live region: it changes four times a second while playing. */
const props = defineProps<{
  entries: TimelineEntry[];
  problems: ReplayProblem[];
  context: RankingContext;
}>();
const headingId = useId();
const { t } = useI18n();
/** A ghost label often already says "Ghost · ..."; the screen-reader prefix is only added when it does not. */
const needsGhostPrefix = (name: string) =>
  !name.toLocaleLowerCase().includes(t('replay.table.ghost').toLocaleLowerCase());
const lines = computed(() =>
  props.entries.flatMap(({ event, identity }) => {
    const problem = props.problems[event[2]];
    if (!problem) return [];
    return [
      {
        key: `${identity.id}-${event[0]}-${event[2]}`,
        clock: formatDuration(event[0]),
        name: identity.name,
        isGhost: identity.kind === 'ghost',
        announceGhost: identity.kind === 'ghost' && needsGhostPrefix(identity.name),
        text: feedTextOf(event[3], problem, props.context),
      },
    ];
  }),
);
</script>

<template>
  <Card :aria-labelledby="headingId" class="flex flex-col gap-3 p-5">
    <h2 :id="headingId" class="text-base font-semibold tracking-tight">
      {{ $t('replay.feed.title') }}
    </h2>
    <EmptyState v-if="!lines.length" compact>{{ $t('replay.feed.empty') }}</EmptyState>
    <ol v-else class="flex flex-col gap-2.5 text-sm">
      <li
        v-for="line in lines"
        :key="line.key"
        class="flex flex-col gap-0.5 border-t border-border pt-2.5 first:border-t-0 first:pt-0"
      >
        <span class="font-mono text-caption leading-4 text-muted-foreground tabular-nums">{{
          line.clock
        }}</span>
        <span
          class="flex flex-wrap items-center gap-1.5"
          :class="line.isGhost && 'text-muted-foreground'"
        >
          <Ghost v-if="line.isGhost" class="size-3.5 shrink-0" aria-hidden="true" />
          <span v-if="line.announceGhost" class="sr-only">{{ $t('replay.table.ghost') }}</span>
          <strong class="font-semibold">{{ line.name }}</strong>
          {{ $t(line.text.key, line.text.params) }}
        </span>
      </li>
    </ol>
  </Card>
</template>
