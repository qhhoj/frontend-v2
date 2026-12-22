// Refuses Tailwind's stock radius and type sizes, such as `rounded-md` or `text-lg`.
// Fix: name the role, such as `rounded-control` or `text-subtitle`. Only src/components/shadcn/
// uses the stock radius steps.
import { classTokens, utilityOf } from './class-tokens.mjs';

const STOCK =
  /^(?:rounded(?:-(?:[tblrse]|tl|tr|bl|br|ss|se|ee|es))?(?:-(?:xs|sm|md|lg|xl|2xl|3xl))?|text-(?:xs|lg|xl|[2-9]xl)(?:\/\S+)?)$/;

/**
 * The stock class names used in the string literals of one source line, without their variants;
 * comment lines are ignored.
 */
export const stockUtilities = (line) =>
  classTokens(line)
    .map(utilityOf)
    .filter((name) => STOCK.test(name));
