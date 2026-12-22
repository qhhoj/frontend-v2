// Refuses arbitrary classes such as `text-[13px]`, `rounded-[3px]`, `z-50` or
// `accent-[var(--qh-accent)]`.
// Fix: use the named step or token, for example `text-meta`, `rounded-control`, `z-overlay` or
// `accent-accent`.
import { classTokens, utilityOf } from './class-tokens.mjs';

const ARBITRARY =
  /^(?:text-\[[\d.]+(?:px|r?em)\](?:\/\S+)?|rounded(?:-[a-z]{1,2})?-\[[^\]]+\]|z-\[[^\]]+\]|z-50|accent-\[var\([^\]]+\)\]|(?:min-)?h-\[var\(--qa-[^\]]+\)\])$/;

/**
 * Allowed uses, by file (path under src/) and class: display sizes off the scale, and radii of
 * marks too small for a role radius.
 */
export const ALLOWED = {
  'features/contests/ContestProblemsTable.vue': ['text-[22px]'],
  'features/auth/LoginBrandPanel.vue': ['text-[34px]'],
  'features/appearance/AppearancePreview.vue': ['text-[22px]'],
  'components/CryingBit.vue': ['rounded-[50%]'],
  'features/runtimes/JudgeCard.vue': ['rounded-[2px]'],
  'features/submissions/list/TestStrip.vue': ['rounded-[2px]', 'rounded-[3px]'],
  'features/problems/ProblemTierMark.vue': ['rounded-[3px]'],
  'features/submissions/VerdictDistributionBar.vue': ['rounded-[3px]'],
  'features/not-found/NotFoundPage.vue': ['rounded-[4px]'],
};

/**
 * The arbitrary size, radius and z-index classes in the string literals of one source line, as
 * written; comment lines are ignored.
 */
export const arbitraryUtilities = (line) =>
  classTokens(line).filter((token) => ARBITRARY.test(utilityOf(token)));
