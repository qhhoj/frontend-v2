import type { SubmissionListItem } from '@/api/types/submissions';

type Problem = NonNullable<SubmissionListItem['problem']>;

/**
 * The problem of the newest submission without an AC on that problem, else of the newest one. It
 * only sees the recent submissions, and it skips deleted problems.
 */
export function continueProblem(submissions: readonly SubmissionListItem[]): Problem | null {
  const withProblem = submissions.filter((item) => item.problem && !item.problem.isDeleted);
  const solved = new Set(
    withProblem.filter((item) => item.result === 'AC').map((item) => item.problem?.code),
  );
  const target = withProblem.find((item) => !solved.has(item.problem?.code)) ?? withProblem[0];
  return target?.problem ?? null;
}
