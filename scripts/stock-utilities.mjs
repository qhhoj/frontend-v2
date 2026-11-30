// Tailwind's stock utilities that bypass the named scales (docs/design-language.md).
// Radius: app code names the role (`rounded-control`, `rounded-cell`, `rounded-row`, `rounded-card`, `rounded-pill`), which sits on shadcn's
// scale; the stock steps (`rounded-md`, `rounded-lg`) belong to the generated components in src/components/shadcn/ only.
// Type size: `text-xs` and `text-lg` ... `text-9xl` still render, but the scale is text-tiny|caption|meta|sm|base|title|subtitle|section|display|page|stat|hero|score.
// Shadows are Tailwind's own since the shadcn rework (`shadow-xs` on controls and cards, `shadow-md`/`shadow-float` on floating surfaces) and are not matched.
import { classTokens, utilityOf } from './class-tokens.mjs';

const STOCK =
  /^(?:rounded(?:-(?:[tblrse]|tl|tr|bl|br|ss|se|ee|es))?(?:-(?:xs|sm|md|lg|xl|2xl|3xl))?|text-(?:xs|lg|xl|[2-9]xl)(?:\/\S+)?)$/;

/** The stock class names used in the string literals of one source line, without their variants; comment lines are ignored. */
export const stockUtilities = (line) =>
  classTokens(line)
    .map(utilityOf)
    .filter((name) => STOCK.test(name));
