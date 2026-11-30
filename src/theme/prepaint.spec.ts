import { describe, expect, it } from 'vitest';
import html from '../../index.html?raw';
import { ACCENTS } from './appearance';
import clayDark from './themes/clay-dark.css?raw';
import clayLight from './themes/clay-light.css?raw';
import { AUTO_THEME, canonicalPreference, resolveTheme, THEMES } from './registry';

const THEME_CSS: Record<string, string> = { 'clay-light': clayLight, 'clay-dark': clayDark };
const script = /<script>([\s\S]*?)<\/script>/.exec(html)![1]!;
const literal = (name: string) =>
  new RegExp(`var ${name} = (\\{[^}]*\\}|\\[[^\\]]*\\]);`).exec(script)![1]!;
const strings = (source: string) => [...source.matchAll(/'([^']+)'/g)].map((match) => match[1]!);
const pairs = (source: string) =>
  Object.fromEntries(
    [...source.matchAll(/'?([\w-]+)'?:\s*'([^']+)'/g)].map((match) => [match[1]!, match[2]!]),
  );

describe('pre-paint script', () => {
  it('knows exactly the registry themes, with the --qh-ground of each', () => {
    const grounds = pairs(literal('grounds'));
    expect(Object.keys(grounds).sort()).toEqual(THEMES.map((theme) => theme.id).sort());
    for (const theme of THEMES) {
      const css = THEME_CSS[theme.id]!;
      expect(grounds[theme.id]).toBe(/--qh-ground:\s*(#[0-9a-f]{6})/i.exec(css)![1]);
    }
  });

  it('maps the legacy and retired values like the registry', () => {
    const legacy = pairs(literal('legacy'));
    for (const [value, id] of Object.entries(legacy)) expect(canonicalPreference(value)).toBe(id);
    for (const value of ['light', 'dark', 'glass-light', 'glass-dark']) {
      expect(legacy[value], value).toBeDefined();
    }
    expect(script).toContain("'clay-' + scheme");
  });

  it('lists the accent presets of ACCENTS', () => {
    expect(strings(literal('accents'))).toEqual(ACCENTS.map((accent) => accent.id));
  });

  it('paints no Glass variables', () => {
    expect(script).not.toContain('setProperty');
  });
});

describe('resolveTheme', () => {
  it.each([
    ['clay-light', 'dark', 'clay-light'],
    ['clay-dark', 'light', 'clay-dark'],
    ['light', 'dark', 'clay-light'],
    ['dark', 'light', 'clay-dark'],
    ['glass-light', 'dark', 'clay-light'],
    ['glass-dark', 'light', 'clay-dark'],
    ['glass-auto', 'dark', 'clay-dark'],
    ['glass-auto', 'light', 'clay-light'],
    [AUTO_THEME, 'dark', 'clay-dark'],
    [AUTO_THEME, 'light', 'clay-light'],
    ['something-unknown', 'dark', 'clay-dark'],
  ] as const)('%s on a %s device is %s', (preference, scheme, id) => {
    expect(resolveTheme(preference, scheme).id).toBe(id);
  });
});
