// Refuses retired classes: the radii `rounded-tile` and `rounded-panel`, and old colour names such
// as `bg-surface` that generate no CSS.
// Fix: use a role radius and the shadcn names. Brand colour is `primary`, and muted text is
// `text-muted-foreground`.
import { classTokens, utilityOf } from './class-tokens.mjs';

const RADIUS = /^rounded(?:-(?:[tblrse]|tl|tr|bl|br|ss|se|ee|es))?-(?:tile|panel)$/;
const COLOUR =
  /^(?:bg|text|border(?:-[trblxyse])?|ring(?:-offset)?|outline|fill|stroke|divide|from|to|via|decoration|caret|placeholder|accent|shadow)-(?:ground|content|surface(?:-solid|-strong|-hover)?|line(?:-strong|-control|-accent)?|accent-(?:2|text|soft|soft-text)|on-accent|focus|negative(?:-bg)?)(?:\/\d+)?$/;

/**
 * The retired classes used in the string literals of one source line, without their variants;
 * comment lines are ignored.
 */
export const retiredUtilities = (line) =>
  classTokens(line)
    .map(utilityOf)
    .filter((name) => RADIUS.test(name) || COLOUR.test(name));
