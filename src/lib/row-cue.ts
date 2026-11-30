/** The meaning a list row carries with a faint tint (the mark or word inside the row still says it in text). */
export type RowCue = 'positive' | 'warning' | 'destructive' | 'info' | 'primary';

/**
 * Literal classes for a table row or a stacked card (`DataTable` `rowAttrs`): a light tint only, never a side bar (owner
 * 2026-11-30: no coloured edge indicators). The ink of the row stays the body colour, so contrast is that of the card. Colour
 * never stands alone: the row also holds a chip, a dot or a word that says the state.
 */
export const ROW_CUE_CLASSES: Record<RowCue, string> = {
  positive: 'bg-positive-bg/40',
  warning: 'bg-warning-bg/40',
  destructive: 'bg-destructive-bg/40',
  info: 'bg-info-bg/40',
  primary: 'bg-primary-soft/40',
};
