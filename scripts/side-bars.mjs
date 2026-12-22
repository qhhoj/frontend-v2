// Refuses a thick or coloured left edge, such as `border-l-4` or `border-l-primary`, in
// src/features and src/components/ui. A hairline `border-l` is fine.
// Fix: show the state as a light tint such as `bg-primary-soft`, plus a chip or a dot.
import { classTokens, utilityOf } from './class-tokens.mjs';

const SIDE_BAR = /^border-[ls]-(?!(?:0|1|px)$).+$/;
const SCOPE = /^(?:features|components\/ui)\//;

/**
 * The side-bar classes used in the string literals of one source line (and the file's path under
 * src/); only features and the kit are checked.
 */
export const sideBars = (line, rel) =>
  SCOPE.test(rel)
    ? classTokens(line)
        .map(utilityOf)
        .filter((name) => SIDE_BAR.test(name))
    : [];
