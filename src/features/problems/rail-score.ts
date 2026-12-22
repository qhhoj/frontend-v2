import type { SubmissionListItem } from '@/api/types/submissions';
import type { ScoreScale } from './submit-result';

/** Decimals of a score whose scale carries none of its own: the submission page's. */
const SITE_DIGITS = 2;

/**
 * One rail row's score. `max` is null when the row does not say what its scale tops out at, and
 * `points` is null before a score.
 */
export interface RailScore {
  scale: 'contest' | 'site';
  points: number | null;
  max: number | null;
  digits: number;
}

/**
 * A contest row counts contest points, and any other row counts problem points.
 * The contest maximum is known only for the viewer's own contest.
 */
export function railScore(
  submission: Pick<SubmissionListItem, 'points' | 'contest'>,
  scale: ScoreScale,
): RailScore {
  const { contest } = submission;
  const isUnjudged = submission.points === null;
  if (!contest || (contest.points === null && !isUnjudged))
    return {
      scale: 'site',
      points: submission.points,
      max: scale.problemPoints,
      digits: SITE_DIGITS,
    };
  const own = scale.contest?.key === contest.key ? scale.contest : null;
  return {
    scale: 'contest',
    points: isUnjudged ? null : contest.points,
    max: own?.points ?? null,
    digits: own?.precision ?? SITE_DIGITS,
  };
}
