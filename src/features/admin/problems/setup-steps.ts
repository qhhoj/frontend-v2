import type { EditableProblem } from '@/api/types/problem-editing';
import type { TestCase } from '@/api/types/problem-data';
import { scoredCasePoints } from './data/test-cases';

export type SetupStepId = 'info' | 'statement' | 'tests' | 'scoring' | 'trial' | 'publish';

export interface SetupStep {
  id: SetupStepId;
  isDone: boolean;
  /** Where the step is done: an editor tab or the problem page. */
  routeName: string;
}

const isWritten = (text: string | undefined) => (text ?? '').trim() !== '';

/**
 * A statement in any slot counts: the base description, a translation's (a new problem is often written in Vietnamese
 * only) or a PDF statement.
 */
const hasStatement = (problem: EditableProblem) =>
  problem.pdfStatementUrl !== null ||
  isWritten(problem.editor?.description) ||
  (problem.editor?.translations ?? []).some((translation) => isWritten(translation.description));

/**
 * The manual setup steps of a new problem, in order. `cases` is null while the test data is
 * unknown, which counts as not done.
 */
export function setupSteps(
  problem: EditableProblem,
  cases: readonly TestCase[] | null,
): SetupStep[] {
  // An external-judge problem keeps its tests and points on the remote judge.
  const isExternal = problem.externalJudge !== null;
  const hasCases = (cases ?? []).some((testCase) => testCase.type === 'C');
  return [
    { id: 'info', isDone: true, routeName: 'admin-problemGeneral' },
    { id: 'statement', isDone: hasStatement(problem), routeName: 'admin-problemStatements' },
    { id: 'tests', isDone: isExternal || hasCases, routeName: 'admin-problemData' },
    {
      id: 'scoring',
      isDone: isExternal || (hasCases && scoredCasePoints(cases ?? []) > 0),
      routeName: 'admin-problemData',
    },
    { id: 'trial', isDone: problem.viewerStatus !== null, routeName: 'problem' },
    { id: 'publish', isDone: problem.isPublic, routeName: 'admin-problemGeneral' },
  ];
}

/** The step to do next: the first one not done; null when every step is done. */
export const nextStep = (steps: readonly SetupStep[]): SetupStep | null =>
  steps.find((step) => !step.isDone) ?? null;

/**
 * Never shown on a public problem. A private site problem whose earlier steps are done shows
 * nothing, because it may stay private for a contest.
 */
export function isSetupOpen(problem: EditableProblem, steps: readonly SetupStep[]): boolean {
  if (problem.isPublic) return false;
  const beforePublishing = steps.filter((step) => step.id !== 'publish');
  return problem.isOrganizationPrivate || beforePublishing.some((step) => !step.isDone);
}
