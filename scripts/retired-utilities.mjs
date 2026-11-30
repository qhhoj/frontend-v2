// Class names retired from the scales (docs/design-language.md).
// Radius: `rounded-tile` (20 px) and `rounded-panel` (28 px) sat between the roles.
// Colour: the pre-shadcn names (`text-content`, `bg-surface`, `border-line`, `ring-focus` ...) generate no CSS any more; the shadcn-vue
// vocabulary replaced them on 2026-11-30 (`text-foreground`, `bg-card`, `border-border`, `ring-ring`; table in theme/shadcn.css and the web-style skill).
// `muted` and `accent` still exist with shadcn's meaning (a grey fill, the hover fill), so they are not listed: brand colour is `primary`,
// muted text is `text-muted-foreground`.
import { classTokens, utilityOf } from './class-tokens.mjs';

const RADIUS = /^rounded(?:-(?:[tblrse]|tl|tr|bl|br|ss|se|ee|es))?-(?:tile|panel)$/;
const COLOUR =
  /^(?:bg|text|border(?:-[trblxyse])?|ring(?:-offset)?|outline|fill|stroke|divide|from|to|via|decoration|caret|placeholder|accent|shadow)-(?:ground|content|surface(?:-solid|-strong|-hover)?|line(?:-strong|-control|-accent)?|accent-(?:2|text|soft|soft-text)|on-accent|focus|negative(?:-bg)?)(?:\/\d+)?$/;

/** The retired classes used in the string literals of one source line, without their variants; comment lines are ignored. */
export const retiredUtilities = (line) =>
  classTokens(line)
    .map(utilityOf)
    .filter((name) => RADIUS.test(name) || COLOUR.test(name));
