import { cn } from 'cn';
import { buttonVariants } from '@/components/shadcn/button';

/**
 * The one button recipe: shadcn-vue's `buttonVariants` (src/components/shadcn/button) under the kit's own names, for `AppButton`,
 * `IconButton` and `buttonClass()` in `admin/ui/controls.ts`. Tones map to shadcn variants (primary = default, secondary = outline,
 * danger = destructive); the height comes from the control tokens, so the admin scope and touch screens size it (36 px, 32 in
 * admin and rows, 44 on touch). Disabled is `aria-disabled` (the button keeps focus) with the muted pair, never opacity.
 * A button with `aria-pressed` is a toggle and wears the primary-soft pair while pressed. `link` is an inline text action: no
 * box, a 44 px hit area. `row` is a whole list line.
 */
export type ButtonTone = 'primary' | 'secondary' | 'ghost' | 'danger' | 'link' | 'row';
export type ButtonSize = 'sm' | 'md' | 'lg';
type BoxedTone = Exclude<ButtonTone, 'link' | 'row'>;

const DISABLED =
  'aria-disabled:cursor-not-allowed aria-disabled:border-border aria-disabled:bg-muted aria-disabled:text-muted-foreground aria-disabled:shadow-none aria-disabled:hover:bg-muted aria-disabled:active:translate-y-0 disabled:cursor-not-allowed';

const VARIANTS = {
  primary: 'default',
  secondary: 'outline',
  ghost: 'ghost',
  danger: 'destructive',
} as const satisfies Record<BoxedTone, string>;

const SIZES = { sm: 'sm', md: 'default', lg: 'lg' } as const;
const ICON_SIZES = { sm: 'icon-sm', md: 'icon', lg: 'icon-lg' } as const;

/** Heights from the tokens instead of shadcn's fixed ones (`h-auto` clears them). */
const HEIGHTS: Record<ButtonSize, string> = {
  sm: 'h-auto min-h-(--qh-control-sm)',
  md: 'h-auto min-h-(--qh-control)',
  lg: 'h-auto min-h-(--qh-control-lg) px-4',
};
const ICON_WIDTHS: Record<ButtonSize, string> = {
  sm: 'size-auto min-h-(--qh-control-sm) min-w-(--qh-control-sm)',
  md: 'size-auto min-h-(--qh-control) min-w-(--qh-control)',
  lg: 'size-auto min-h-(--qh-control-lg) min-w-(--qh-control-lg)',
};

/** A toggle that is on (`aria-pressed`): the primary-soft pair, whatever the hover. */
const PRESSED =
  'aria-pressed:border-primary aria-pressed:bg-primary-soft aria-pressed:text-primary-soft-foreground aria-pressed:hover:bg-primary-soft';

/**
 * `row`: a button that is a whole line of a list or form (a closed composer, a folded comment, a version in a history): full
 * width, left aligned, regular muted text that wraps, on a hairline row. `pressed` takes the primary-soft pair.
 */
const ROW_CLASSES =
  'inline-flex min-h-(--qh-control) w-full items-center justify-start gap-2 rounded-row border border-border bg-card px-3 py-2 text-left text-sm font-normal text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground';

/** A text action inside a sentence or a card: brand text, underlined on hover; `::after` stretches the hit area to 44 px. */
const LINK_CLASSES =
  "relative inline-flex items-center gap-1.5 text-sm font-medium text-primary-text underline-offset-4 after:absolute after:inset-x-0 after:top-1/2 after:h-11 after:-translate-y-1/2 after:content-[''] hover:underline";

export interface ButtonClassOptions {
  tone?: ButtonTone;
  size?: ButtonSize;
  /** A square, icon-only button. */
  iconOnly?: boolean;
  /** Full width of its container. */
  block?: boolean;
}

/** The class list of a button or button-styled link. */
export function buttonClasses({
  tone = 'secondary',
  size = 'md',
  iconOnly = false,
  block = false,
}: ButtonClassOptions = {}) {
  if (tone === 'row') return cn(ROW_CLASSES, DISABLED, PRESSED);
  if (tone === 'link')
    return cn(
      LINK_CLASSES,
      'aria-disabled:cursor-not-allowed aria-disabled:text-muted-foreground aria-disabled:no-underline',
      block && 'w-full',
    );
  return cn(
    buttonVariants({ variant: VARIANTS[tone], size: iconOnly ? ICON_SIZES[size] : SIZES[size] }),
    iconOnly ? ICON_WIDTHS[size] : HEIGHTS[size],
    DISABLED,
    PRESSED,
    block && 'w-full',
  );
}
