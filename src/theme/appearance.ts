/**
 * A visitor's own look: an accent preset. Mode (light, dark or auto) is not part of it: it stays the theme preference
 * (`siteTheme` on the account). The backend stores the same shape (`appearance`, backend Task 20). Add a preset: its id
 * here, a block in every theme file, the label in both locales, the id in the pre-paint script's `accents`, and in the
 * backend's `APPEARANCE_ACCENTS`.
 */
export const ACCENTS = [
  { id: 'clay', labelKey: 'appearance.accent.clay' },
  { id: 'orchid', labelKey: 'appearance.accent.orchid' },
  { id: 'ocean', labelKey: 'appearance.accent.ocean' },
  { id: 'mint', labelKey: 'appearance.accent.mint' },
  { id: 'sunset', labelKey: 'appearance.accent.sunset' },
  { id: 'gold', labelKey: 'appearance.accent.gold' },
  { id: 'mono', labelKey: 'appearance.accent.mono' },
  { id: 'red', labelKey: 'appearance.accent.red' },
] as const;

export type AccentId = (typeof ACCENTS)[number]['id'];

export interface Appearance {
  accent: AccentId;
  /** Glass was retired (2026-11-30) and is not shown; the backend still takes the field, so the look always sends the neutral value. */
  glass: 0;
  /** Same: the background glow is gone; the look always sends 100, the old default. */
  glow: 100;
}

/** A theme as designed, given its own preset (`ThemeDefinition.accent`). Turning the look on starts here, so it changes nothing until a control moves. */
export const siteLook = (accent: AccentId): Appearance => ({ accent, glass: 0, glow: 100 });

/** Stored JSON and backend values are untrusted: anything without a valid accent is "no look". Old `glass` and `glow` values are dropped. */
export function parseAppearance(value: unknown): Appearance | null {
  if (typeof value !== 'object' || value === null) return null;
  const preset = ACCENTS.find(
    (candidate) => candidate.id === (value as { accent?: unknown }).accent,
  );
  return preset ? siteLook(preset.id) : null;
}
