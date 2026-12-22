import { PROBLEM_CODE_PATTERN, PROBLEM_CODE_MAX } from '../problem-code';
import type { UserChip } from '@/api/types/admin-common';
import type { ImportOptions } from '@/api/types/problem-imports';
import { translate } from '@/i18n';
import type { CreationOwner } from '../../creation/creation-owners';
import type { CreationScope } from '../../creation/creation-scope';
import { SYNC_POLYGON } from '../../admin-screens';
import type { FieldErrors } from '../../ui/admin-errors';
import { PROBLEM_LIMITS } from '../general/problem-form';
import { parseLanguageMap } from './import-job';

export const { min: POINTS_MIN, max: POINTS_MAX } = PROBLEM_LIMITS.points;
/** Backend `MaxLength(30)` of the two language names in `PolygonImportQueryDto`. */
export const LANGUAGE_NAME_MAX = 30;

export const IMPORT_MODES = ['create', 'update'] as const;
export type ImportMode = (typeof IMPORT_MODES)[number];
/** Backend `ProblemImportsService.resolveJob`: a site create needs `judge.add_problem` (an organization create its creation rights, see `canCreateFor`); update needs the edit rule (`canEdit`, `edit_own_problem`), and a Polygon link import's update `judge.sync_polygon_problem` too. */
export const IMPORT_MODE_PERMISSION: Record<ImportMode, string> = {
  create: 'judge.add_problem',
  update: 'judge.edit_own_problem',
};

export interface ImportForm {
  file: File | null;
  code: string;
  mode: ImportMode;
  /** Who owns a created problem: an administered organization, or null for the site. Not sent on update. */
  owner: CreationOwner | null;
  groupId: string;
  typeIds: string[];
  points: string;
  authors: UserChip[];
  curators: UserChip[];
  mainStatementLanguage: string;
  tutorialLanguage: string;
  languageMapText: string;
  ignoreZeroPointBatches: boolean;
  ignoreZeroPointCases: boolean;
  appendMainSolution: boolean;
  importTutorial: boolean;
}

/** The fields `ImportOptionsForm` renders an error under; an issue on any other field (`storage` of a quota refusal) needs the page line. */
export const IMPORT_FORM_FIELDS = [
  'file',
  'code',
  'mode',
  'groupId',
  'typeIds',
  'points',
  'authors',
  'curators',
  'mainStatementLanguage',
  'tutorialLanguage',
  'statementLanguages',
];

export const emptyImportForm = (): ImportForm => ({
  file: null,
  code: '',
  mode: 'create',
  owner: null,
  groupId: '',
  typeIds: [],
  points: '',
  authors: [],
  curators: [],
  mainStatementLanguage: '',
  tutorialLanguage: '',
  languageMapText: '',
  ignoreZeroPointBatches: false,
  ignoreZeroPointCases: false,
  appendMainSolution: false,
  importTutorial: true,
});

const isPointsInRange = (text: string) => {
  if (!/^\d+$/.test(text)) return false;
  const points = Number(text);
  return points >= POINTS_MIN && points <= POINTS_MAX;
};

function fileAndCodeErrors(form: ImportForm, needsFile: boolean): FieldErrors {
  const errors: FieldErrors = {};
  if (needsFile && !form.file) errors.file = translate('admin.polygon.form.submitNeedsFile');
  if (!PROBLEM_CODE_PATTERN.test(form.code))
    errors.code = translate('admin.polygon.form.codeInvalid');
  return errors;
}

/** The permission a mode still needs, or null when the viewer may use it (see `missingForMode`). */
export type MissingForMode = (mode: ImportMode) => string | null;

function modeAndPointsErrors(form: ImportForm, missingFor: MissingForMode): FieldErrors {
  const errors: FieldErrors = {};
  const missing = missingFor(form.mode);
  if (missing) errors.mode = translate('admin.ui.needsPermission', { permission: missing });
  const points = form.points.trim();
  if (points && !isPointsInRange(points))
    errors.points = translate('admin.polygon.form.pointsRange', {
      min: POINTS_MIN,
      max: POINTS_MAX,
    });
  return errors;
}

const isTooLong = (text: string) => text.trim().length > LANGUAGE_NAME_MAX;

function languageErrors(form: ImportForm): FieldErrors {
  const errors: FieldErrors = {};
  const tooLong = translate('admin.polygon.form.languageTooLong', { max: LANGUAGE_NAME_MAX });
  if (isTooLong(form.mainStatementLanguage)) errors.mainStatementLanguage = tooLong;
  if (isTooLong(form.tutorialLanguage)) errors.tutorialLanguage = tooLong;
  const { invalid } = parseLanguageMap(form.languageMapText);
  if (invalid.length > 0)
    errors.statementLanguages = translate('admin.polygon.form.languageMapInvalid', {
      pairs: invalid.join(', '),
    });
  return errors;
}

/**
 * Local checks, the same ones the backend DTO and the permission check make; the server's own refusals arrive as field
 * errors. An import from Polygon has no file (`needsFile: false`).
 */
export function importFormErrors(
  form: ImportForm,
  missingFor: MissingForMode,
  { needsFile = true }: { needsFile?: boolean } = {},
): FieldErrors {
  return {
    ...fileAndCodeErrors(form, needsFile),
    ...modeAndPointsErrors(form, missingFor),
    ...languageErrors(form),
  };
}

/** Whether the viewer may create for this owner: an organization needs the organization scope, the site `judge.add_problem` (the session's `problemCreation`). */
export const canCreateFor = (owner: CreationOwner | null, scope: CreationScope): boolean =>
  owner ? scope.organizations : scope.site;

/** What an import viewer holds: `edit_own_problem`, whether an update may replace a Polygon link, and the session's problem creation scope. */
export interface ImportRights {
  canEditOwn: boolean;
  /** Always true for a zip import (no link); a Polygon link import's update replaces the link and needs `judge.sync_polygon_problem`. */
  canRelink: boolean;
  scope: CreationScope;
}

/** The permission a mode lacks for this viewer, or null: create needs a creation scope (site or organization), update `edit_own_problem` (and the sync permission to relink). */
export function missingForMode(mode: ImportMode, rights: ImportRights): string | null {
  if (mode === 'create')
    return rights.scope.site || rights.scope.organizations ? null : IMPORT_MODE_PERMISSION.create;
  if (!rights.canEditOwn) return IMPORT_MODE_PERMISSION.update;
  return rights.canRelink ? null : SYNC_POLYGON;
}

/** The list, or undefined when empty: an empty list in a JSON body would clear the stored authors, curators or types. */
const nonEmpty = <T>(items: T[]) => (items.length > 0 ? items : undefined);

const optionalText = (text: string) => text.trim() || undefined;

/** Options as the query string takes them: an empty choice is left out, not sent as an empty value. */
export function toImportOptions(form: ImportForm): ImportOptions {
  return {
    code: form.code,
    mode: form.mode,
    organization: form.mode === 'create' ? form.owner?.slug : undefined,
    authors: nonEmpty(form.authors.map((chip) => chip.id)),
    curators: nonEmpty(form.curators.map((chip) => chip.id)),
    groupId: form.groupId || undefined,
    typeIds: nonEmpty(form.typeIds),
    points: form.points.trim() ? Number(form.points) : undefined,
    mainStatementLanguage: optionalText(form.mainStatementLanguage),
    statementLanguages: nonEmpty(parseLanguageMap(form.languageMapText).pairs),
    tutorialLanguage: optionalText(form.tutorialLanguage),
    ignoreZeroPointBatches: form.ignoreZeroPointBatches,
    ignoreZeroPointCases: form.ignoreZeroPointCases,
    appendMainSolution: form.appendMainSolution,
    importTutorial: form.importTutorial,
  };
}

/** A Polygon short name as a problem code (`xau-doi-xung` -> `xau_doi_xung`); empty when nothing usable is left. */
export function codeFromPolygonName(name: string): string {
  const code = name
    .toLowerCase()
    .replace(/[^a-z0-9_]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, PROBLEM_CODE_MAX);
  return PROBLEM_CODE_PATTERN.test(code) ? code : '';
}
