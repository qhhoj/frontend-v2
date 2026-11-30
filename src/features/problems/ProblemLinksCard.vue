<script setup lang="ts">
import { BookOpen, ExternalLink, Flag, ListChecks, Trophy } from 'lucide-vue-next';
import type { Component } from 'vue';
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import type { RouteLocationRaw } from 'vue-router';
import type { ProblemDetail } from '@/api/types/problems';
import Card from '@/components/ui/Card.vue';
import ShortLinkButton from '@/features/short-links/ShortLinkButton.vue';
import { shortLinkPath } from '@/features/short-links/short-link-path';
import { useSessionStore } from '@/stores/session.store';
import PdfLink from './PdfLink.vue';

/**
 * Where else this problem leads: a titled card whose header holds the actions (the PDF link, the copy-link icon) and whose rows
 * are the links, each led by a Lucide icon. The viewer's own submissions have their card above (its "xem tất cả" is that link).
 * One PDF control: the uploaded statement when there is one, else the rendered text statement.
 */
const props = defineProps<{ problem: ProblemDetail; hasEditorial: boolean }>();
const route = useRoute();
const session = useSessionStore();

interface LinkRow {
  key: string;
  to: RouteLocationRaw;
  labelKey: string;
  icon: Component;
}
const rows = computed<LinkRow[]>(() => [
  {
    key: 'all-submissions',
    to: { name: 'submissions', query: { problem: props.problem.code } },
    labelKey: 'problem.rail.links.submissions',
    icon: ListChecks,
  },
  {
    key: 'best-submissions',
    to: { name: 'problem-best', params: { code: props.problem.code } },
    labelKey: 'problem.rail.links.best',
    icon: Trophy,
  },
  ...(props.hasEditorial
    ? [
        {
          key: 'editorial',
          to: { query: { ...route.query, tab: 'editorial' } },
          labelKey: 'problem.tabs.editorial',
          icon: BookOpen,
        },
      ]
    : []),
  ...(session.status === 'authenticated'
    ? [
        {
          key: 'report',
          to: { name: 'ticket-new', query: { problem: props.problem.code } },
          labelKey: 'problem.rail.links.report',
          icon: Flag,
        },
      ]
    : []),
]);
const ROW =
  'flex min-h-10 touch:min-h-11 cursor-pointer items-center gap-3 rounded-row px-3 text-sm hover:bg-accent';
const ICON = 'size-4 shrink-0 text-muted-foreground';
</script>

<template>
  <Card
    as="nav"
    padding="md"
    :title="$t('problem.rail.links.title')"
    :aria-label="$t('problem.rail.links.label')"
    data-testid="header-actions"
  >
    <template #actions>
      <PdfLink :problem="problem" />
      <ShortLinkButton compact :path="shortLinkPath({ kind: 'problem', code: problem.code })" />
    </template>
    <ul class="m-0 -mx-3 list-none p-0">
      <li v-for="row in rows" :key="row.key">
        <RouterLink :to="row.to" :data-testid="`${row.key}-link`" :class="ROW">
          <component :is="row.icon" aria-hidden="true" :class="ICON" />{{ $t(row.labelKey) }}
        </RouterLink>
      </li>
      <li v-if="problem.materialUrl">
        <a
          :href="problem.materialUrl"
          target="_blank"
          rel="noopener"
          data-testid="material-link"
          :class="ROW"
        >
          <ExternalLink aria-hidden="true" :class="ICON" />{{ $t('problem.rail.links.material') }}
        </a>
      </li>
    </ul>
  </Card>
</template>
