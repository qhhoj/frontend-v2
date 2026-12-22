import { buttonClasses } from '@/components/ui/button-classes';
import type { ButtonTone } from '@/components/ui/button-classes';
import { CARD_VARIANTS } from '@/components/ui/Card.variants';
import { INPUT_LOOK } from '@/components/ui/FormField.control';

/**
 * Admin control classes. A disabled control keeps focus (`aria-disabled`) and uses muted token
 * colours, never opacity.
 */
const CONTROL_HEIGHT = 'min-h-(--qh-control)';

export type { ButtonTone };
export type ControlSize = 'sm' | 'md';

/**
 * Button classes for an element that `AppButton` cannot be. Use one primary per page, and danger
 * only for destructive actions.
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

/**
 * Text inputs, selects and textareas: shadcn's `Input` look (`INPUT_LOOK`,
 * `components/ui/FormField.control.ts`) at the control height. Disabled: muted pair, no opacity.
 */
export const INPUT = INPUT_LOOK;

/** A checkbox drawn as a toggle button: language and verdict pickers. */
export const CHECK_CHIP = `inline-flex ${CONTROL_HEIGHT} items-center gap-2 rounded-control border border-input px-3 text-sm has-[:checked]:border-primary has-[:checked]:bg-primary-soft has-[:checked]:text-primary-soft-foreground`;

/** A button that stays on (`aria-pressed`): the pressed one wears the accent-soft pair. */
export const TOGGLE = `${buttonClass('secondary')} aria-pressed:border-primary aria-pressed:bg-primary-soft aria-pressed:text-primary-soft-foreground`;

/** A form or table card: sections inside are split by hairlines, not by more cards. */
export const CARD = CARD_VARIANTS.flat;

/** One item of a page header's "⋯ Thêm" menu (`AdminPageHeader` #overflow). */
export const OVERFLOW_ITEM =
  'flex min-h-(--qa-control) w-full items-center gap-2 rounded-cell px-3 text-left text-sm hover:bg-accent disabled:cursor-not-allowed disabled:opacity-60';
