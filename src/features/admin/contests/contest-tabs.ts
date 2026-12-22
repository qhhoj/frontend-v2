import { defineAsyncComponent } from 'vue';
import type { Component } from 'vue';
import type { EditableContest } from '@/api/types/contest-editing';

export type ContestTabId =
  | 'general'
  | 'problems'
  | 'announcements'
  | 'ranking'
  | 'actions'
  | 'participants'
  | 'ghosts'
  | 'data';
export interface ContestTab {
  id: ContestTabId;
  routeName: string;
  labelKey: string;
}

/** The editor's tabs, in the order shown. */
export const CONTEST_TABS: ContestTab[] = [
  {
    id: 'general',
    routeName: 'admin-contestGeneral',
    labelKey: 'admin.contests.tabs.general',
  },
  {
    id: 'problems',
    routeName: 'admin-contestProblems',
    labelKey: 'admin.contests.tabs.problems',
  },
  {
    id: 'announcements',
    routeName: 'admin-contestAnnouncements',
    labelKey: 'admin.contests.tabs.announcements',
  },
  {
    id: 'ranking',
    routeName: 'admin-contestRanking',
    labelKey: 'admin.contests.tabs.ranking',
  },
  {
    id: 'actions',
    routeName: 'admin-contestActions',
    labelKey: 'admin.contests.tabs.actions',
  },
  {
    id: 'participants',
    routeName: 'admin-contestParticipants',
    labelKey: 'admin.contests.tabs.participants',
  },
  {
    id: 'ghosts',
    routeName: 'admin-contestGhosts',
    labelKey: 'admin.ghosts.tab',
  },
  {
    id: 'data',
    routeName: 'admin-contestData',
    labelKey: 'admin.contests.tabs.data',
  },
];

const TAB_COMPONENTS: Record<ContestTabId, Component> = {
  general: defineAsyncComponent(() => import('./general/ContestGeneralTab.vue')),
  problems: defineAsyncComponent(() => import('./problems/ContestProblemsTab.vue')),
  announcements: defineAsyncComponent(() => import('./announcements/ContestAnnouncementsTab.vue')),
  ranking: defineAsyncComponent(() => import('./ranking/ContestRankingTab.vue')),
  actions: defineAsyncComponent(() => import('./actions/ContestActionsTab.vue')),
  participants: defineAsyncComponent(() => import('./participants/ContestParticipantsTab.vue')),
  ghosts: defineAsyncComponent(() => import('./ghosts/ContestGhostsTab.vue')),
  data: defineAsyncComponent(() => import('./data/ContestDataTab.vue')),
};

/** The tab a route name belongs to, or null for a route that is not one of the editor's tabs. */
export function contestTabOf(routeName: unknown): ContestTabId | null {
  return CONTEST_TABS.find((tab) => tab.routeName === routeName)?.id ?? null;
}

export function contestTabComponent(id: ContestTabId): Component {
  return TAB_COMPONENTS[id];
}

/** The count chip a tab carries: the problems and the participants; the other tabs carry none. */
export function contestTabCount(id: ContestTabId, contest: EditableContest): number | null {
  if (id === 'problems') return contest.problems?.length ?? null;
  if (id === 'participants') return contest.userCount;
  return null;
}
