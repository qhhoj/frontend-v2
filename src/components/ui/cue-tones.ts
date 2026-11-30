/**
 * The seven cues (DESIGN.md colour cue map): one meaning each, the same on every page. Chip and StatusDot take them as `tone`.
 * A verdict's own parts stay verdict-*; everything else that says one of these uses the cue.
 */
export type CueTone = 'live' | 'upcoming' | 'ended' | 'full' | 'partial' | 'zero' | 'attention';

export const CUE_TONES: readonly CueTone[] = [
  'live',
  'upcoming',
  'ended',
  'full',
  'partial',
  'zero',
  'attention',
];

/** Whole class names, so Tailwind finds them. */
export const CUE_TEXT: Record<CueTone, string> = {
  live: 'text-cue-live',
  upcoming: 'text-cue-upcoming',
  ended: 'text-cue-ended',
  full: 'text-cue-full',
  partial: 'text-cue-partial',
  zero: 'text-cue-zero',
  attention: 'text-cue-attention',
};

export const CUE_DOT: Record<CueTone, string> = {
  live: 'bg-cue-live',
  upcoming: 'bg-cue-upcoming',
  ended: 'bg-cue-ended',
  full: 'bg-cue-full',
  partial: 'bg-cue-partial',
  zero: 'bg-cue-zero',
  attention: 'bg-cue-attention',
};
