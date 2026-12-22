import type { OrganizationChip, UserChip } from '@/api/types/admin-common';
import type {
  ContestBody,
  ContestFormatName,
  ContestPatch,
  ContestSettings,
  EditableContest,
  LabelStyle,
  ScoreboardVisibility,
  UserSummaryView,
} from '@/api/types/contest-editing';
import { translate } from '@/i18n';
import type { FieldErrors } from '../ui/admin-errors';
import { configFor, FORMAT_FIELDS } from './format-config';

export interface ContestForm {
  key: string;
  name: string;
  summary: string;
  description: string;
  /** Link-preview image: an http(s) URL or a site path; '' for the site image. */
  ogImage: string;
  /** Shown instead of the site logo inside the contest: an http(s) URL or a site path; '' for none. */
  logoOverrideImage: string;
  tags: string[];
  authors: UserChip[];
  curators: UserChip[];
  testers: UserChip[];
  /** The five times are ISO instants (`toISOString`, so equal instants compare equal); '' is unset. */
  startTime: string;
  endTime: string;
  timeLimit: number | null;
  registrationStart: string;
  registrationEnd: string;
  lockedAfter: string;
  frozenLastMinutes: number;
  disallowVirtual: boolean;
  formatName: ContestFormatName;
  formatConfig: Record<string, number | boolean>;
  labelStyle: LabelStyle;
  pointsPrecision: number;
  runPretestsOnly: boolean;
  hideProblemTags: boolean;
  hideProblemAuthors: boolean;
  showShortDisplay: boolean;
  showSubmissionList: boolean;
  /** Read back from `settings.pushAnnouncements`; a plain switch, sent when changed. */
  pushAnnouncements: boolean;
  scoreboardVisibility: ScoreboardVisibility;
  scoreboardCacheTimeout: number;
  viewContestScoreboard: UserChip[];
  /**
   * Hashed, never returned (`requiresAccessCode` and `settings.hasRankingAccessCode` only say one
   * is set): '' keeps the stored code; `remove…` sends '' (removes it).
   */
  accessCode: string;
  removeAccessCode: boolean;
  rankingAccessCode: string;
  removeRankingAccessCode: boolean;
  isVisible: boolean;
  isPrivate: boolean;
  privateContestants: UserChip[];
  isOrganizationPrivate: boolean;
  organizations: OrganizationChip[];
  bannedUsers: UserChip[];
  bannedJudges: string[];
  isRated: boolean;
  rateAll: boolean;
  rateExclude: UserChip[];
  ratingFloor: number | null;
  ratingCeiling: number | null;
  /** Markdown; '' means the contest has no rules (the backend trims). */
  rules: string;
  balloons: boolean;
  /** Balloon volunteers (`balloonStaff`): may use the balloon screen without editing the contest. */
  balloonStaff: UserChip[];
}

/** `RefuseNullFieldsPipe` lets only these be null on PATCH. */
const NULLABLE_CONTEST_FIELDS = [
  'timeLimit',
  'registrationStart',
  'registrationEnd',
  'lockedAfter',
  'ratingFloor',
  'ratingCeiling',
] as const;
const DATE_FIELDS = [
  'startTime',
  'endTime',
  'registrationStart',
  'registrationEnd',
  'lockedAfter',
] as const;
const CHIP_FIELDS = [
  'authors',
  'curators',
  'testers',
  'viewContestScoreboard',
  'privateContestants',
  'bannedUsers',
  'rateExclude',
  'organizations',
  'balloonStaff',
] as const;
/** Handled by `specialFields`, never compared plainly. */
const SPECIAL = [
  'accessCode',
  'removeAccessCode',
  'rankingAccessCode',
  'removeRankingAccessCode',
  'formatConfig',
];

/** The settings send ids; `settings.users` names them (all but a deleted account). */
const chipsFrom = (ids: string[], users: UserSummaryView[]): UserChip[] =>
  ids.map((id) => ({ id, username: users.find((user) => user.id === id)?.username ?? null }));
const nameChips = (users: UserSummaryView[]): UserChip[] =>
  users.map(({ id, username }) => ({ id, username }));
const organizationChips = (ids: string[]): OrganizationChip[] =>
  ids.map((id) => ({ id, slug: null }));

function requireSettings(contest: EditableContest): ContestSettings {
  if (contest.settings === null)
    throw new Error(`Contest ${contest.key} was read without editor settings`);
  return contest.settings;
}

/**
 * An API instant in one spelling (`…T06:00:00.000Z`), so a retyped time equal to the stored one is
 * no change; null is ''.
 */
const instantOf = (iso: string | null): string => (iso ? new Date(iso).toISOString() : '');

export function toContestForm(contest: EditableContest): ContestForm {
  const settings = requireSettings(contest);
  const chipsOf = (ids: string[]) => chipsFrom(ids, settings.users);
  return {
    key: contest.key,
    name: contest.name,
    summary: contest.summary,
    description: contest.description,
    ogImage: settings.ogImage,
    logoOverrideImage: contest.logoOverrideImage,
    tags: [...contest.tags],
    authors: nameChips(contest.authors),
    curators: chipsOf(settings.curators),
    testers: chipsOf(settings.testers),
    startTime: instantOf(contest.startTime),
    endTime: instantOf(contest.endTime),
    timeLimit: contest.timeLimit,
    registrationStart: instantOf(contest.registrationStart),
    registrationEnd: instantOf(contest.registrationEnd),
    lockedAfter: instantOf(settings.lockedAfter),
    frozenLastMinutes: contest.frozenLastMinutes,
    disallowVirtual: contest.disallowVirtual,
    formatName: contest.formatName,
    formatConfig: configFor(contest.formatName, contest.formatConfig),
    labelStyle: contest.labelStyle,
    pointsPrecision: contest.pointsPrecision,
    runPretestsOnly: contest.runPretestsOnly,
    hideProblemTags: contest.hideProblemTags,
    hideProblemAuthors: contest.hideProblemAuthors,
    showShortDisplay: contest.showShortDisplay,
    showSubmissionList: contest.showSubmissionList,
    pushAnnouncements: settings.pushAnnouncements,
    scoreboardVisibility: contest.scoreboardVisibility,
    scoreboardCacheTimeout: settings.scoreboardCacheTimeout,
    viewContestScoreboard: chipsOf(settings.viewContestScoreboard),
    accessCode: '',
    removeAccessCode: false,
    rankingAccessCode: '',
    removeRankingAccessCode: false,
    isVisible: settings.isVisible,
    isPrivate: contest.isPrivate,
    privateContestants: chipsOf(settings.privateContestants),
    isOrganizationPrivate: contest.isOrganizationPrivate,
    organizations: organizationChips(settings.organizations),
    bannedUsers: chipsOf(settings.bannedUsers),
    bannedJudges: [...settings.bannedJudges],
    isRated: contest.isRated,
    rateAll: settings.rateAll,
    rateExclude: chipsOf(settings.rateExclude),
    ratingFloor: settings.ratingFloor,
    ratingCeiling: settings.ratingCeiling,
    rules: contest.rules,
    balloons: settings.balloons,
    balloonStaff: chipsOf(settings.balloonStaff),
  };
}

/**
 * A new contest as this form starts it. Lettered problems and two decimals are the form's choice,
 * not the backend's defaults.
 */
export const emptyContestForm = (): ContestForm => ({
  key: '',
  name: '',
  summary: '',
  description: '',
  ogImage: '',
  logoOverrideImage: '',
  tags: [],
  authors: [],
  curators: [],
  testers: [],
  startTime: '',
  endTime: '',
  timeLimit: null,
  registrationStart: '',
  registrationEnd: '',
  lockedAfter: '',
  frozenLastMinutes: 0,
  disallowVirtual: false,
  formatName: 'default',
  formatConfig: {},
  labelStyle: 'alpha',
  pointsPrecision: 2,
  runPretestsOnly: false,
  hideProblemTags: false,
  hideProblemAuthors: false,
  showShortDisplay: false,
  showSubmissionList: false,
  pushAnnouncements: false,
  scoreboardVisibility: 'V',
  scoreboardCacheTimeout: 0,
  viewContestScoreboard: [],
  accessCode: '',
  removeAccessCode: false,
  rankingAccessCode: '',
  removeRankingAccessCode: false,
  isVisible: false,
  isPrivate: false,
  privateContestants: [],
  isOrganizationPrivate: false,
  organizations: [],
  bannedUsers: [],
  bannedJudges: [],
  isRated: false,
  rateAll: false,
  rateExclude: [],
  ratingFloor: null,
  ratingCeiling: null,
  rules: '',
  balloons: false,
  balloonStaff: [],
});

const sameJson = (left: unknown, right: unknown) => JSON.stringify(left) === JSON.stringify(right);
const isNullable = (key: string) => (NULLABLE_CONTEST_FIELDS as readonly string[]).includes(key);

/** A form value as the DTO wants it, or `undefined` when it must not be sent (a non-nullable field left empty). */
function sentValue(key: keyof ContestForm, value: unknown): unknown {
  if ((CHIP_FIELDS as readonly string[]).includes(key))
    return (value as UserChip[]).map((chip) => chip.id);
  if ((DATE_FIELDS as readonly string[]).includes(key))
    return value || (isNullable(key) ? null : undefined);
  if (typeof value === 'number' && Number.isNaN(value)) return undefined;
  if (value === null) return isNullable(key) ? null : undefined;
  return value;
}

/** The access codes and the format: sent only when typed, removed, or changed. */
function specialFields(before: ContestForm, after: ContestForm): ContestPatch {
  const patch: Record<string, unknown> = {};
  if (after.removeAccessCode) patch.accessCode = '';
  else if (after.accessCode !== '') patch.accessCode = after.accessCode;
  if (after.removeRankingAccessCode) patch.rankingAccessCode = '';
  else if (after.rankingAccessCode !== '') patch.rankingAccessCode = after.rankingAccessCode;
  if (!sameJson(before.formatConfig, after.formatConfig) || before.formatName !== after.formatName)
    patch.formatConfig = after.formatConfig;
  return patch;
}

/**
 * Only the changed members, with the PATCH meaning of null (a cleared nullable field) and never a
 * null for a field that refuses it.
 */
export function changedContestFields(before: ContestForm, after: ContestForm): ContestPatch {
  const patch: Record<string, unknown> = { ...specialFields(before, after) };
  for (const key of Object.keys(after) as (keyof ContestForm)[]) {
    if (SPECIAL.includes(key) || key === 'key' || sameJson(before[key], after[key])) continue;
    const value = sentValue(key, after[key]);
    if (value !== undefined) patch[key] = value;
  }
  return patch;
}

/**
 * Mirrors the backend: `judge.change_contest_visibility` shows any contest;
 * `judge.create_private_contest` only a private or organization-private one.
 */
export function canSetVisible(
  form: Pick<ContestForm, 'isPrivate' | 'isOrganizationPrivate'>,
  can: (permission: string) => boolean,
): boolean {
  if (can('judge.change_contest_visibility')) return true;
  const isPrivately = form.isPrivate || form.isOrganizationPrivate;
  return isPrivately && can('judge.create_private_contest');
}

/**
 * The POST body: what the create page asks. The other settings start at the server's defaults and
 * are edited afterwards.
 */
export const toContestBody = (form: ContestForm): ContestBody => ({
  key: form.key,
  name: form.name.trim(),
  startTime: form.startTime,
  endTime: form.endTime,
  labelStyle: form.labelStyle,
  pointsPrecision: form.pointsPrecision,
});

/** A whole number in range; a cleared number box is '' or NaN, and neither may reach the server. */
const isWholeIn = (value: unknown, min: number, max: number) =>
  typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max;

type Message = (key: string) => string;
const isBadCount = (value: number, max = Number.POSITIVE_INFINITY) =>
  Number.isNaN(value) || value < 0 || value > max;

function checkWindow(form: ContestForm, message: Message): FieldErrors {
  const errors: FieldErrors = {};
  if (!form.startTime) errors.startTime = message('required');
  if (!form.endTime) errors.endTime = message('required');
  else if (form.startTime && Date.parse(form.endTime) <= Date.parse(form.startTime))
    errors.endTime = message('endBeforeStart');
  return errors;
}

/** Clearable number boxes: text the browser cannot read is NaN, and is refused rather than saved as a clear. */
const UNREADABLE_CHECKED_FIELDS = ['timeLimit', 'ratingFloor', 'ratingCeiling'] as const;

function checkNumbers(form: ContestForm, message: Message): FieldErrors {
  const errors: FieldErrors = {};
  if (isBadCount(form.scoreboardCacheTimeout, 86_400))
    errors.scoreboardCacheTimeout = message('cacheTimeout');
  if (isBadCount(form.frozenLastMinutes)) errors.frozenLastMinutes = message('frozen');
  if (form.tags.length > 20) errors.tags = message('tags');
  if (!isWholeIn(form.pointsPrecision, 0, 10)) errors.pointsPrecision = message('pointsPrecision');
  for (const field of UNREADABLE_CHECKED_FIELDS)
    if (Number.isNaN(form[field])) errors[field] = message('notNumber');
  return errors;
}

function checkRating(form: ContestForm, message: Message): FieldErrors {
  const { ratingFloor: floor, ratingCeiling: ceiling } = form;
  return floor !== null && ceiling !== null && floor > ceiling
    ? { ratingCeiling: message('ratingRange') }
    : {};
}

/** Each minutes field of the chosen format must be a whole, non-negative number (`formatConfig.<name>`). */
function checkFormatConfig(form: ContestForm, message: Message): FieldErrors {
  const errors: FieldErrors = {};
  for (const field of FORMAT_FIELDS[form.formatName]) {
    if (
      field.kind === 'minutes' &&
      !isWholeIn(form.formatConfig[field.name], 0, Number.MAX_SAFE_INTEGER)
    )
      errors[`formatConfig.${field.name}`] = message('penalty');
  }
  return errors;
}

/** backend `CONTEST_RULES_MAX`. */
export const RULES_MAX_LENGTH = 8192;

function checkOperations(form: ContestForm): FieldErrors {
  return form.rules.length > RULES_MAX_LENGTH
    ? { rules: translate('admin.contestRules.errors.rules', { max: RULES_MAX_LENGTH }) }
    : {};
}

/** backend `IMAGE_URL_PATTERN`: empty, an http(s) URL or a site path (not `//host`), at most 150 characters. */
const IMAGE_URL_PATTERN = /^(|https?:\/\/[^\s"'<>]+|\/(?!\/)[^\s"'<>]*)$/;
const IMAGE_URL_MAX = 150;

function checkImages(form: ContestForm, message: Message): FieldErrors {
  const errors: FieldErrors = {};
  for (const field of ['ogImage', 'logoOverrideImage'] as const) {
    const value = form[field];
    if (value.length > IMAGE_URL_MAX || !IMAGE_URL_PATTERN.test(value))
      errors[field] = message('imageUrl');
  }
  return errors;
}

/** The backend's contest key rule (`CONTEST_KEY_PATTERN`): lowercase letters, digits and underscores, 1 to 32. */
export const CONTEST_KEY_PATTERN = /^[a-z0-9_]{1,32}$/;
const CONTEST_NAME_MAX = 100;

/** What only a new contest checks: its key (an old key is never re-checked) and its name, before any request. */
export function checkContestIdentity(form: Pick<ContestForm, 'key' | 'name'>): FieldErrors {
  const message: Message = (key) => translate(`admin.contests.general.errors.${key}`);
  const errors: FieldErrors = {};
  if (!CONTEST_KEY_PATTERN.test(form.key)) errors.key = message('key');
  const nameLength = form.name.trim().length;
  if (nameLength < 1 || nameLength > CONTEST_NAME_MAX) errors.name = message('name');
  return errors;
}

export function checkContestForm(form: ContestForm): FieldErrors {
  const message: Message = (key) => translate(`admin.contests.general.errors.${key}`);
  return {
    ...checkWindow(form, message),
    ...checkNumbers(form, message),
    ...checkRating(form, message),
    ...checkFormatConfig(form, message),
    ...checkOperations(form),
    ...checkImages(form, message),
  };
}
