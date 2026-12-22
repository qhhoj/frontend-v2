import type { ContestSettings, EditableContest } from '@/api/types/contest-editing';
import { contestDetail, contestProblem, contestViewer } from '../fixtures';

export const contestSettings = (overrides: Partial<ContestSettings> = {}): ContestSettings => ({
  isVisible: false,
  isPrivate: false,
  isOrganizationPrivate: false,
  organizations: [],
  privateContestants: [],
  curators: [],
  testers: [],
  bannedUsers: [],
  bannedJudges: [],
  viewContestScoreboard: [],
  lockedAfter: null,
  scoreboardCacheTimeout: 0,
  rateAll: false,
  rateExclude: [],
  ratingFloor: null,
  ratingCeiling: null,
  pushAnnouncements: false,
  balloons: false,
  balloonStaff: [],
  publishAfterEnd: false,
  publishAfterEndBy: null,
  ogImage: '',
  hasRankingAccessCode: false,
  problemOutputPrefixes: [],
  users: [],
  ...overrides,
});

/** A contest as its editor reads it: two problems and the settings. */
export const editableContest = (
  overrides: Partial<EditableContest> = {},
  settings: Partial<ContestSettings> = {},
): EditableContest => ({
  ...contestDetail(),
  problems: [contestProblem(0), contestProblem(1)],
  viewer: contestViewer({ canEdit: true, isEditor: true }),
  settings: contestSettings(settings),
  ...overrides,
});
