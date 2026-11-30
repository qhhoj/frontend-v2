import { describe, expect, it } from 'vitest';
import styles from './styles.css?raw';
import clayDark from './themes/clay-dark.css?raw';
import clayLight from './themes/clay-light.css?raw';
import { ACCENTS } from './appearance';
import { THEMES } from './registry';

const FILES: Record<string, string> = { 'clay-light': clayLight, 'clay-dark': clayDark };
/** What an accent preset sets (the rest of a theme's tokens never follows the accent). */
const ACCENT_TOKENS = [
  'surface-hover',
  'line-accent',
  'accent',
  'accent-2',
  'accent-text',
  'accent-soft',
  'accent-soft-text',
  'on-accent',
  'focus-ring',
];

type Tokens = Record<string, string>;
interface Rule {
  selector: string;
  tokens: Tokens;
}

function parseRules(css: string): Rule[] {
  const rules: Rule[] = [];
  for (const match of css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^}]*)\}/g)) {
    const tokens: Tokens = {};
    for (const declaration of match[2]!.matchAll(/--qh-([a-z0-9-]+):\s*([^;]+);/g)) {
      tokens[declaration[1]!] = declaration[2]!.trim();
    }
    rules.push({ selector: match[1]!.trim(), tokens });
  }
  return rules;
}

const baseRule = (id: string) =>
  parseRules(FILES[id]!).find(
    (rule) =>
      rule.selector.includes(`[data-theme='${id}']`) && !rule.selector.includes('data-accent'),
  )!;
const presetRule = (id: string, accent: string) =>
  parseRules(FILES[id]!).find((rule) =>
    rule.selector.startsWith(`:root[data-theme='${id}'][data-accent='${accent}']`),
  );

type Rgba = [number, number, number, number];
function parseColor(value: string): Rgba {
  const hex = /^#([0-9a-f]{6})$/i.exec(value);
  if (hex) {
    const value24 = parseInt(hex[1]!, 16);
    return [(value24 >> 16) & 255, (value24 >> 8) & 255, value24 & 255, 1];
  }
  const rgb = /^rgba?\(([^)]+)\)$/.exec(value);
  if (!rgb) throw new Error(`Not a colour: ${value}`);
  const [red, green, blue, alpha] = rgb[1]!.split(',').map((part) => Number(part.trim()));
  return [red!, green!, blue!, alpha ?? 1];
}
const over = (top: Rgba, under: Rgba): Rgba => {
  const alpha = top[3];
  return [0, 1, 2]
    .map((index) => top[index]! * alpha + under[index]! * (1 - alpha))
    .concat(1) as Rgba;
};
const luminance = ([red, green, blue]: Rgba) => {
  const [lr, lg, lb] = [red, green, blue].map((channel) => {
    const unit = channel / 255;
    return unit <= 0.03928 ? unit / 12.92 : ((unit + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * lr! + 0.7152 * lg! + 0.0722 * lb!;
};
const ratio = (first: Rgba, second: Rgba) => {
  const [hi, lo] = [luminance(first), luminance(second)].sort((left, right) => right - left);
  return (hi! + 0.05) / (lo! + 0.05);
};

describe.each(THEMES)('theme $id', (theme) => {
  const base = baseRule(theme.id).tokens;

  it('is registered with a file, an import and the right colour scheme', () => {
    expect(FILES[theme.id], 'a CSS file').toBeDefined();
    expect(styles).toContain(`./themes/${theme.id}.css`);
    expect(FILES[theme.id]).toContain(`color-scheme: ${theme.scheme}`);
  });

  it('carries no Glass machinery', () => {
    expect(FILES[theme.id]).not.toMatch(/--qh-(blur|blob|glow|gradient-accent)/);
  });

  it('has a base that equals its own accent preset, and a rule for every accent', () => {
    for (const { id } of ACCENTS) {
      const rule = presetRule(theme.id, id);
      expect(rule, `preset ${id}`).toBeDefined();
      expect(Object.keys(rule!.tokens).sort(), `preset ${id} tokens`).toEqual(
        [...ACCENT_TOKENS].sort(),
      );
    }
    const own = presetRule(theme.id, theme.accent)!.tokens;
    for (const token of ACCENT_TOKENS) expect(base[token], token).toBe(own[token]);
  });

  describe.each(ACCENTS.map((accent) => accent.id))('accent %s', (accent) => {
    const tokens: Tokens = { ...base, ...presetRule(theme.id, accent)!.tokens };
    const color = (name: string) => parseColor(tokens[name]!);
    const grounds = ['ground', 'surface', 'surface-strong', 'surface-hover'].map((name) => ({
      name,
      color: color(name),
    }));
    const failures = (pairs: Array<[string, Rgba, Rgba]>, minimum: number) =>
      pairs
        .map(([label, fg, bg]) => [label, ratio(fg, bg)] as const)
        .filter(([, value]) => value < minimum)
        .map(([label, value]) => `${label} ${value.toFixed(2)}`);

    it('keeps text at 4.5:1 on every ground', () => {
      const pairs: Array<[string, Rgba, Rgba]> = [];
      for (const ground of grounds) {
        for (const text of ['text', 'text-muted', 'accent-text']) {
          pairs.push([`${text} on ${ground.name}`, color(text), ground.color]);
        }
        pairs.push([
          `accent-soft-text on soft over ${ground.name}`,
          color('accent-soft-text'),
          over(color('accent-soft'), ground.color),
        ]);
      }
      pairs.push(['on-accent on accent', color('on-accent'), color('accent')]);
      expect(failures(pairs, 4.5)).toEqual([]);
    });

    it('keeps the accent fill at 3:1 on the ground', () => {
      expect(failures([['accent on ground', color('accent'), color('ground')]], 3)).toEqual([]);
    });
  });

  it('keeps status, verdict, tag and syntax colours at 4.5:1', () => {
    const color = (name: string) => parseColor(base[name]!);
    const surface = color('surface');
    const tile = over(color('surface-strong'), surface);
    const pairs: Array<[string, Rgba, Rgba]> = [];
    for (const name of ['positive', 'negative']) {
      pairs.push([`${name} on surface`, color(name), surface]);
    }
    for (const name of Object.keys(base).filter((key) => /^(verdict-[a-z]+|tag-\d)$/.test(key))) {
      const bg = base[`${name}-bg`];
      if (bg) pairs.push([`${name} on its tint`, color(name), over(parseColor(bg), surface)]);
    }
    for (const name of Object.keys(base).filter((key) => key.startsWith('syntax-'))) {
      pairs.push([`${name} on tile`, color(name), tile]);
    }
    const failing = pairs.filter(([, fg, bg]) => ratio(fg, bg) < 4.5).map(([label]) => label);
    expect(failing).toEqual([]);
  });
});
