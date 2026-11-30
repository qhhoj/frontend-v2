/**
 * What the kit adds to shadcn's `Checkbox` and `RadioGroupItem` (the 16 px box and dot): the disabled pair instead of shadcn's 50 %
 * opacity, and the row they sit in.
 */
export const CHECKBOX_DISABLED =
  'disabled:cursor-not-allowed disabled:border-border disabled:bg-muted disabled:text-muted-foreground disabled:[opacity:1]! disabled:data-checked:bg-primary-soft disabled:data-checked:text-primary-soft-foreground';

export const RADIO_DISABLED =
  'disabled:cursor-not-allowed disabled:border-border disabled:bg-muted disabled:[opacity:1]! disabled:data-checked:bg-primary-soft';

/** One option row: 44 px tall on a coarse pointer, the whole row is the click target. */
export const CHOICE_ROW = 'flex items-start gap-3 leading-normal touch:min-h-11 touch:items-center';
