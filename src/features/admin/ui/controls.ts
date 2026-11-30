import { buttonClasses } from '@/components/ui/button-classes';
import type { ButtonTone } from '@/components/ui/button-classes';
import { CARD_VARIANTS } from '@/components/ui/Card.variants';

/**
 * Admin control classes (design-system/qhhoj/pages/admin.md). Heights follow `--qh-control`: 44 px on public pages, and inside `.qh-admin` the small step
 * (36 px on a fine pointer, 44 px on a coarse one). Controls are `rounded-cell`; pills
 * are only for chips, segmented filters and status. A disabled control keeps focus (`aria-disabled`) and wears muted token
 * pairs, never opacity.
 */
const CONTROL_HEIGHT = 'min-h-(--qh-control)';

export type { ButtonTone };
export type ControlSize = 'sm' | 'md';

/**
 * The class list of a button or button-styled link: the kit's recipe (`components/ui/button-classes.ts`), the one source of sizes
 * and tones. Prefer `AppButton`; this is for a classed element the component cannot be. Primary: one per page; danger: destructive
 * only, outlined.
 */
export const buttonClass = (tone: ButtonTone = 'secondary', size: ControlSize = 'md') =>
  buttonClasses({ tone, size });

/** A square icon-only button; give it an `aria-label` and a `title`. */
export const iconButtonClass = (tone: ButtonTone = 'ghost', size: ControlSize = 'md') =>
  buttonClasses({ tone, size, iconOnly: true });

export const BUTTON = {
  primary: buttonClass('primary'),
  secondary: buttonClass('secondary'),
  ghost: buttonClass('ghost'),
  danger: buttonClass('danger'),
} as const;

/** Text inputs, selects and textareas. Text stays at the inherited 16 px, so iOS does not zoom. Disabled: muted pair, no opacity. */
export const INPUT = `${CONTROL_HEIGHT} w-full rounded-cell border border-input bg-card px-3 text-foreground aria-invalid:border-destructive aria-invalid:inset-ring aria-invalid:inset-ring-destructive disabled:cursor-not-allowed disabled:border-border disabled:bg-muted disabled:text-muted-foreground`;

/** A checkbox styled as a pill: language and verdict pickers. */
export const CHECK_CHIP = `inline-flex ${CONTROL_HEIGHT} items-center gap-2 rounded-pill border border-input px-3 text-sm has-[:checked]:border-primary has-[:checked]:bg-primary-soft has-[:checked]:text-primary-soft-foreground`;

/** A button that stays on (`aria-pressed`): the pressed one wears the accent-soft pair. */
export const TOGGLE = `${buttonClass('secondary')} aria-pressed:border-primary aria-pressed:bg-primary-soft aria-pressed:text-primary-soft-foreground`;

/** A form or table card: sections inside are split by hairlines, not by more cards. */
export const CARD = CARD_VARIANTS.flat;

/** One item of a page header's "⋯ Thêm" menu (`AdminPageHeader` #overflow). */
export const OVERFLOW_ITEM =
  'flex min-h-(--qa-control) w-full items-center gap-2 rounded-cell px-3 text-left text-sm hover:bg-accent disabled:cursor-not-allowed disabled:opacity-60';
