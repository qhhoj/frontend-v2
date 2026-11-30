/**
 * Card recipes. `glass` (the old name of the page card) is shadcn-vue's card: card colour, hairline, the smallest shadow.
 * `inset` is a grey tile inside a card. `flat` is a card without the shadow (admin forms and tables). `plain` has no chrome: one
 * section inside a card that another part draws (the blog rail).
 */
export const CARD_VARIANTS = {
  glass: 'glass rounded-card text-card-foreground',
  inset: 'rounded-row bg-muted',
  flat: 'rounded-card border border-border bg-card text-card-foreground',
  plain: '',
} as const;

export type CardVariant = keyof typeof CARD_VARIANTS;

/** Card padding 16/20/24 px. Unset, the caller pads the card itself. */
export const CARD_PADDING = { sm: 'p-4', md: 'p-5', lg: 'p-6' } as const;

export type CardPadding = keyof typeof CARD_PADDING;

/** The header's full-bleed rule needs the card's own padding to reach the edges, so it is keyed by the same sizes. */
export const CARD_HEADER_BLEED = { sm: '-mx-4 px-4', md: '-mx-5 px-5', lg: '-mx-6 px-6' } as const;
