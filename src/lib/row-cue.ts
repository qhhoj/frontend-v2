/** The meaning a list row carries with a coloured edge and a faint tint (the mark or word inside the row still says it in text). */
export type RowCue = 'positive' | 'warning' | 'destructive' | 'info' | 'primary';

/**
 * Literal classes for a table row or a stacked card (`DataTable` `rowAttrs`): a 3 px edge and a 6 % tint. The ink of the row
 * stays the body colour, so contrast is that of the card. Colour never stands alone: the row also holds a mark or a word.
 */
export const ROW_CUE_CLASSES: Record<RowCue, string> = {
  positive: 'border-l-3 border-l-positive bg-positive-bg/40',
  warning: 'border-l-3 border-l-warning bg-warning-bg/40',
  destructive: 'border-l-3 border-l-destructive bg-destructive-bg/40',
  info: 'border-l-3 border-l-info bg-info-bg/40',
  primary: 'border-l-3 border-l-primary bg-primary-soft/40',
};
