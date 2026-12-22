/** The meaning a list row carries with a faint tint (the mark or word inside the row still says it in text). */
export type RowCue = 'positive' | 'warning' | 'destructive' | 'info' | 'primary';

/**
 * A light tint only, never a coloured side bar. Colour never stands alone: the row also holds a
 * chip, dot or word that says the state.
 */
export const ROW_CUE_CLASSES: Record<RowCue, string> = {
  positive: 'bg-positive-bg/40',
  warning: 'bg-warning-bg/40',
  destructive: 'bg-destructive-bg/40',
  info: 'bg-info-bg/40',
  primary: 'bg-primary-soft/40',
};
