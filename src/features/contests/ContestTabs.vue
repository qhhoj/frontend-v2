<script setup lang="ts">
import { Settings } from 'lucide-vue-next';
import { computed, toRef } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRoute } from 'vue-router';
import type { ContestPhase } from '@/api/types/contests';
import Tabs from '@/components/ui/Tabs.vue';
import type { TabItem } from '@/components/ui/Tabs.vue';
import {
  contestEditTarget,
  type ContestEditScreen,
} from '@/features/admin/edit-link/admin-edit-targets';
import { useSessionStore } from '@/stores/session.store';
import AnnouncementLiveRegion from './AnnouncementLiveRegion.vue';
import { useUnreadAnnouncementCount } from './announcement-seen';
import { useContestQuery } from './contests.queries';
import { useStreamedContest } from './live/use-streamed-contest';

/**
 * `current` names the tab to light up on a page that is not a tab's own route (a problem's best submissions lights `contest`).
 * `inHeader`: the strip sits in the page's `PageHeader #tabs` (underline look, extra tabs behind "⋯ Thêm"); otherwise it is
 * the pill strip above a page that has not moved its tabs yet.
 */
const { t } = useI18n();
const props = defineProps<{
  contestKey: string;
  phase?: ContestPhase;
  current?: string;
  inHeader?: boolean;
}>();
interface ContestTab {
  name: string;
  labelKey: string;
  /** Shown only once the contest has ended (the replay answers 409 before). */
  isEndedOnly?: boolean;
}
const TABS: ContestTab[] = [
  { name: 'contest', labelKey: 'contests.tabs.problems' },
  { name: 'contest-announcements', labelKey: 'contests.tabs.announcements' },
  { name: 'contest-submissions', labelKey: 'contests.tabs.submissions' },
  { name: 'contest-stats', labelKey: 'contests.tabs.stats' },
  { name: 'contest-ranking', labelKey: 'contests.tabs.ranking' },
  { name: 'contest-replay', labelKey: 'contests.tabs.replay', isEndedOnly: true },
];
const visibleTabs = computed(() =>
  TABS.filter((tab) => !tab.isEndedOnly || props.phase === 'ended'),
);
const unread = useUnreadAnnouncementCount(toRef(props, 'contestKey'));
/** Balloon volunteers and editors of a contest with balloons on get the queue's tab; read from the cached contest answer. */
const { data: contest } = useContestQuery(() => props.contestKey);
const canViewBalloons = computed(() => contest.value?.viewer.canViewBalloons ?? false);
const route = useRoute();
const session = useSessionStore();
/** The editor tab that matches a public contest page: the problem list opens Problems, the board opens Ranking; others General. */
const EDIT_SCREEN_OF_PAGE: Record<string, ContestEditScreen> = {
  contest: 'contestProblems',
  'contest-announcements': 'contestAnnouncements',
  'contest-ranking': 'contestRanking',
};
/** Editors' "Quản lý": the admin editor's tab that matches the page they are on. */
const manageTarget = computed(() =>
  contest.value
    ? contestEditTarget(
        session.user,
        contest.value,
        EDIT_SCREEN_OF_PAGE[props.current ?? String(route.name)],
      )
    : null,
);
/** This page streams announcements while the contest can still get them, unless the app shell streams it (the viewer is in it). */
const streamed = useStreamedContest();
const isStreaming = computed(
  () =>
    props.phase !== undefined &&
    props.phase !== 'ended' &&
    !streamed.isPending.value &&
    streamed.contest.value?.key !== props.contestKey,
);
const tabs = computed<TabItem[]>(() => {
  const own = visibleTabs.value.map((tab) => ({
    key: tab.name,
    label: t(tab.labelKey),
    to: { name: tab.name, params: { key: props.contestKey } },
    isCurrent: tab.name === props.current,
    ...(tab.name === 'contest-announcements' && unread.value > 0
      ? {
          count: String(unread.value),
          countTone: 'accent' as const,
          countLabel: t('contests.announcements.unread', { count: unread.value }, unread.value),
          countTestid: 'tab-badge',
        }
      : {}),
  }));
  const balloons = {
    key: 'contest-balloons',
    label: t('balloons.tab'),
    to: { name: 'contest-balloons', params: { key: props.contestKey } },
  };
  const manage = manageTarget.value && {
    key: 'contest-manage',
    label: t('contests.tabs.manage'),
    to: manageTarget.value,
    icon: Settings,
    testid: 'contest-manage-tab',
  };
  return [...own, ...(canViewBalloons.value ? [balloons] : []), ...(manage ? [manage] : [])];
});
</script>

<template>
  <Tabs
    :items="tabs"
    :label="t('contests.tabs.label')"
    :variant="inHeader ? 'underline' : 'pill'"
    :overflow="inHeader ? 'menu' : 'scroll'"
  />
  <AnnouncementLiveRegion :contest-key="contestKey" :is-streaming="isStreaming" />
</template>
