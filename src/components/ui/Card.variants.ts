/**
 * `card` is the page card, `inset` a grey tile inside a card, `flat` a card without a shadow, and
 * `plain` has no chrome.
 */
export const CARD_VARIANTS = {
  card: 'card-surface rounded-card text-card-foreground',
  inset: 'rounded-row bg-muted',
  flat: 'rounded-card border border-border bg-card text-card-foreground',
  plain: '',
} as const;

export type CardVariant = keyof typeof CARD_VARIANTS;

/** For a card that is a link or opens something. It lifts on hover, but not with reduced motion. */
export const CARD_INTERACTIVE =
  'transition-[transform,box-shadow] duration-(--duration-fast) ease-(--ease-smooth-out) hover:shadow-md motion-safe:[:root:not([data-low-power])_&]:hover:-translate-y-0.5';

/** Card padding 16/20/24 px. Unset, the caller pads the card itself. */
export const CARD_PADDING = { sm: 'p-4', md: 'p-5', lg: 'p-6' } as const;

export type CardPadding = keyof typeof CARD_PADDING;
