import type { AccentId } from './appearance';

export type ColorScheme = 'dark' | 'light';

export interface ThemeDefinition {
  /** `html[data-theme]` value, the CSS file name in `themes/` and the value saved as a preference. */
  id: string;
  labelKey: string;
  scheme: ColorScheme;
  /** The theme's own accent preset: its base values equal that preset's rule, and a look turned on starts from it. */
  accent: AccentId;
}

/**
 * Every theme. The first one of a scheme is that scheme's default. Accounts and browsers store the ids, so an id never changes.
 *
 * To add a theme:
 * 1. Copy `themes/clay-light.css` to `themes/<id>.css`, keep only the `:root[data-theme='<id>']` selectors, and change the colours.
 *    The file holds the base colours and one rule for each accent in `ACCENTS`.
 * 2. Import it in `styles.css`, add it here, and add its label to both language files.
 * 3. Add its ground colour to `grounds` in the inline script of `index.html`. That changes the script's hash (see CLAUDE.md).
 *
 * `npm test` finds a missing token, accent, import or ground, and text with too little contrast.
 */
export const THEMES: readonly ThemeDefinition[] = [
  { id: 'clay-light', labelKey: 'theme.light', scheme: 'light', accent: 'clay' },
  { id: 'clay-dark', labelKey: 'theme.dark', scheme: 'dark', accent: 'clay' },
];

/**
 * A preference is what the browser or the account's `siteTheme` stores (the backend takes any `^[a-z][a-z0-9-]{0,31}$`):
 * a theme id, or `auto`, which follows the device scheme.
 */
export const AUTO_THEME = 'auto';

/** Values saved before the shadcn look: `light` and `dark` (the first Clay), and the retired Glass themes (2026-11-30). They mean the light, dark or automatic theme. */
const LEGACY_PREFERENCES: Record<string, string> = {
  light: 'clay-light',
  dark: 'clay-dark',
  'glass-light': 'clay-light',
  'glass-dark': 'clay-dark',
  'glass-auto': AUTO_THEME,
};

export const canonicalPreference = (preference: string): string =>
  Object.hasOwn(LEGACY_PREFERENCES, preference) ? LEGACY_PREFERENCES[preference]! : preference;

/** An unknown preference, like `auto`, resolves to the theme of the system scheme. */
export const resolveTheme = (preference: string, systemScheme: ColorScheme): ThemeDefinition => {
  const wanted = canonicalPreference(preference);
  return (
    THEMES.find((theme) => theme.id === wanted) ??
    THEMES.find((theme) => theme.scheme === systemScheme) ??
    THEMES[0]!
  );
};
