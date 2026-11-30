import { badgeVariants } from '@/components/shadcn/badge';

/** What `Chip` and `VerdictBadge` set themselves, so no class of the recipe competes with one of theirs (utility order in the stylesheet, not class order, would decide). */
/** The badge's fixed 12 px text size, which the chips replace with the caption and meta steps. */
const TEXT_SIZE = ['text', 'xs'].join('-');
const OWN = new Set([
  'h-5',
  'px-2',
  'py-0.5',
  'font-medium',
  'overflow-hidden',
  'border-border',
  'border-transparent',
  'text-foreground',
  'rounded-4xl',
  '[&>svg]:size-3!',
]);

/**
 * shadcn's Badge recipe (`badgeVariants`, the outline variant: a bordered, inline, non-wrapping, focusable pill) for `Chip` and
 * `VerdictBadge`, without the radius, height, padding, text size and weight, overflow, border and text colours they choose, and
 * without the link hover fills (a toned chip keeps its tone). Concatenate it with their own classes; do not merge them with
 * `cn`, which would drop a custom text size as a duplicate text colour.
 */
export const BADGE_CLASSES = badgeVariants({ variant: 'outline' })
  .split(/\s+/)
  .filter((token) => !OWN.has(token) && token !== TEXT_SIZE && !token.startsWith('[a]:hover:'))
  .join(' ');
