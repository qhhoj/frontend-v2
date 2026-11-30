<script setup lang="ts">
import type { SwitcherEntry, SwitcherStatus } from './problem-switcher';

/**
 * The contest's problems beside the statement, while the viewer's participation holds this one. The page decides when
 * it is ready (`useProblemRail`). Below `lg` the contest bar above already names the contest: the strip is the chips alone.
 */
const props = defineProps<{
  contestKey: string;
  contestName: string;
  entries: SwitcherEntry[];
  /** An ended contest opened from `?contest=`: its links carry the key so the context follows the reader. */
  carriesContest?: boolean;
}>();
const problemLink = (code: string) => ({
  name: 'problem',
  params: { code },
  query: props.carriesContest ? { contest: props.contestKey } : {},
});
const STATUS_CLASSES: Record<SwitcherStatus, string> = {
  solved: 'text-verdict-ac',
  tried: 'text-verdict-wa',
  untried: 'text-muted-foreground',
  unknown: 'text-muted-foreground',
};
const LINK =
  'flex min-h-11 items-center gap-3 rounded-row px-3 py-2 hover:bg-accent aria-[current=page]:bg-primary-soft aria-[current=page]:text-primary-soft-foreground';
</script>

<template>
  <nav
    data-testid="problem-switcher"
    :aria-label="$t('problemSwitcher.title')"
    class="glass min-w-0 rounded-card p-2 lg:sticky lg:top-20"
  >
    <RouterLink
      :to="{ name: 'contest', params: { key: contestKey } }"
      class="hidden min-h-11 items-center px-3 font-display text-sm font-semibold hover:text-primary-text lg:flex"
      >{{ contestName }}</RouterLink
    >
    <ul class="m-0 flex list-none gap-1 overflow-x-auto p-0 lg:flex-col lg:overflow-visible">
      <li v-for="entry in entries" :key="entry.code" class="shrink-0">
        <RouterLink
          :to="problemLink(entry.code)"
          :aria-current="entry.isCurrent ? 'page' : undefined"
          :class="LINK"
        >
          <span class="font-display text-subtitle leading-7 font-bold">{{ entry.label }}</span>
          <span class="flex min-w-0 flex-col">
            <span class="max-w-40 truncate font-semibold lg:max-w-none lg:whitespace-normal">{{
              entry.name
            }}</span>
            <span :class="['text-caption', STATUS_CLASSES[entry.status]]">{{
              $t(`problemSwitcher.status.${entry.status}`)
            }}</span>
          </span>
        </RouterLink>
      </li>
    </ul>
  </nav>
</template>
