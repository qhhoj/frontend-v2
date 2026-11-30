/**
 * The one button recipe (docs/design-language.md): `AppButton`/`IconButton`, and `buttonClass()` in `admin/ui/controls.ts` which
 * delegates here. Corner and height come from the control tokens, so `.qh-admin` gives 12 px corners and the small height; the
 * `in-[.qh-admin]:` classes swap the public look (gradient primary, wide padding) for the admin one.
 * Disabled is `aria-disabled` plus a muted token pair, never opacity. A button with `aria-pressed` is a toggle and wears the
 * accent-soft pair while pressed. `link` is an inline text action: no box, a 44 px hit area.
 */
export type ButtonTone = 'primary' | 'secondary' | 'ghost' | 'danger' | 'link' | 'row';
export type ButtonSize = 'sm' | 'md' | 'lg';
type BoxedTone = Exclude<ButtonTone, 'link' | 'row'>;

const CURSOR = 'aria-disabled:cursor-not-allowed disabled:cursor-not-allowed';

/** Boxed tones: a pending or not-yet-allowed primary wears the accent-soft pair; danger is outlined. */
const BOXED_TONES: Record<BoxedTone, string> = {
  primary:
    'bg-gradient-accent font-bold text-primary-foreground aria-disabled:bg-none aria-disabled:bg-primary-soft aria-disabled:text-primary-soft-foreground',
  secondary:
    'border border-input bg-card font-semibold text-foreground hover:bg-accent aria-disabled:text-muted-foreground disabled:text-muted-foreground',
  ghost:
    'border border-transparent bg-transparent font-semibold text-foreground hover:bg-accent aria-disabled:text-muted-foreground disabled:text-muted-foreground',
  danger:
    'border border-destructive bg-card font-semibold text-destructive hover:bg-accent aria-disabled:text-muted-foreground',
};

/**
 * `row`: a button that is a whole line of a list or form (a closed composer, a folded comment, a version in a history): full
 * width, left aligned, regular muted text that wraps, on a card-radius hairline row. `pressed` takes the accent-soft pair.
 */
const ROW_CLASSES =
  'inline-flex min-h-(--qh-control) w-full items-center justify-start gap-2 rounded-card border border-border bg-card px-4 py-2 text-left text-sm font-normal text-muted-foreground hover:bg-accent aria-disabled:bg-muted aria-disabled:text-muted-foreground aria-disabled:hover:bg-muted';

/** Inside `.qh-admin`, a boxed tone takes the admin look on top of the public one. */
const ADMIN_SCOPE_TONES: Record<BoxedTone, string> = {
  primary:
    'in-[.qh-admin]:border in-[.qh-admin]:border-primary in-[.qh-admin]:bg-none in-[.qh-admin]:bg-primary in-[.qh-admin]:font-semibold in-[.qh-admin]:hover:border-primary in-[.qh-admin]:hover:bg-primary in-[.qh-admin]:aria-disabled:border-border in-[.qh-admin]:aria-disabled:bg-muted in-[.qh-admin]:aria-disabled:text-muted-foreground',
  secondary: 'in-[.qh-admin]:aria-disabled:border-border in-[.qh-admin]:aria-disabled:bg-muted',
  ghost: '',
  danger: 'in-[.qh-admin]:aria-disabled:border-border in-[.qh-admin]:aria-disabled:bg-muted',
};

/** A toggle that is on (`aria-pressed`): the accent-soft pair, whatever the hover. */
const PRESSED =
  'aria-pressed:border-primary aria-pressed:bg-primary-soft aria-pressed:text-primary-soft-foreground aria-pressed:hover:bg-primary-soft';

/** A text action inside a sentence or a card: underlined accent text; `::after` stretches the hit area to 44 px. */
const LINK_CLASSES =
  "relative inline-flex items-center gap-1.5 text-primary-text underline after:absolute after:inset-x-0 after:top-1/2 after:h-11 after:-translate-y-1/2 after:content-[''] hover:text-primary aria-disabled:text-muted-foreground";

const TOKEN_HEIGHTS: Record<ButtonSize, string> = {
  sm: 'min-h-(--qh-control-sm) gap-1.5',
  md: 'min-h-(--qh-control) gap-2',
  lg: 'min-h-(--qh-control-lg) gap-2',
};

const TOKEN_PADDING: Record<ButtonSize, string> = {
  sm: 'px-4 in-[.qh-admin]:px-2.5',
  md: 'px-5 in-[.qh-admin]:px-3.5',
  lg: 'px-6 in-[.qh-admin]:px-3.5',
};

/** Square icon-only buttons: as wide as they are tall, no side padding. */
const TOKEN_ICON_WIDTHS: Record<ButtonSize, string> = {
  sm: 'min-w-(--qh-control-sm) px-0',
  md: 'min-w-(--qh-control) px-0',
  lg: 'min-w-(--qh-control-lg) px-0',
};

export interface ButtonClassOptions {
  tone?: ButtonTone;
  size?: ButtonSize;
  /** A square, icon-only button (token shape). */
  iconOnly?: boolean;
  /** Full width of its container. */
  block?: boolean;
}

function boxedClasses(tone: BoxedTone, size: ButtonSize, iconOnly: boolean) {
  const width = iconOnly ? TOKEN_ICON_WIDTHS[size] : TOKEN_PADDING[size];
  return `inline-flex ${TOKEN_HEIGHTS[size]} ${width} items-center justify-center whitespace-nowrap rounded-control text-sm in-[.qh-admin]:transition-colors ${CURSOR} ${BOXED_TONES[tone]} ${ADMIN_SCOPE_TONES[tone]} ${PRESSED}`;
}

/** The class list of a button or button-styled link. */
export function buttonClasses({
  tone = 'secondary',
  size = 'md',
  iconOnly = false,
  block = false,
}: ButtonClassOptions = {}) {
  if (tone === 'row') return `${ROW_CLASSES} ${CURSOR} ${PRESSED}`;
  const classes =
    tone === 'link' ? `${LINK_CLASSES} ${CURSOR}` : boxedClasses(tone, size, iconOnly);
  return block ? `${classes} w-full` : classes;
}
