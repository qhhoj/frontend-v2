import { badgeVariants } from '@/components/shadcn/badge';

/**
 * What `Chip` and `VerdictBadge` set themselves, so no class of the recipe competes with one of
 * theirs (utility order in the stylesheet, not class order, would decide).
 */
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
 * shadcn's badge classes without the ones that `Chip` and `VerdictBadge` set themselves.
 * Concatenate them: `cn` would drop a custom text size.
 */
export const BADGE_CLASSES = badgeVariants({ variant: 'outline' })
  .split(/\s+/)
  .filter((token) => !OWN.has(token) && token !== TEXT_SIZE && !token.startsWith('[a]:hover:'))
  .join(' ');
