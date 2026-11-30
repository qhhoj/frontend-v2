// A coloured side bar (a thick or coloured left/right edge on a row, card, header or nav item) may not come back: owner rule
// 2026-11-30, show state as a light tint (bg-primary-soft, bg-warning-bg/40 ...) plus a chip or dot instead.
// Refused in src/features and src/components/ui: `border-l-2|3|4...`, `border-s-2|3|4...` and `border-l-<colour>`, `border-s-<colour>`.
// Plain `border-l`, `border-l-0`, `border-l-1` and `border-l-px` (a hairline divider) stay allowed.
import { classTokens, utilityOf } from './class-tokens.mjs';

const SIDE_BAR = /^border-[ls]-(?!(?:0|1|px)$).+$/;
const SCOPE = /^(?:features|components\/ui)\//;

/** The side-bar classes used in the string literals of one source line (and the file's path under src/); only features and the kit are checked. */
export const sideBars = (line, rel) =>
  SCOPE.test(rel)
    ? classTokens(line)
        .map(utilityOf)
        .filter((name) => SIDE_BAR.test(name))
    : [];
