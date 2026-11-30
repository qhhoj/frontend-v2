import { describe, expect, it } from 'vitest';
import css from './shadcn.css?raw';

describe('shadcn theme aliases', () => {
  it('are declared again on an element with its own accent preset, so a swatch shows its own colour', () => {
    const selector = css.slice(css.lastIndexOf('*/') + 2, css.indexOf('{'));
    expect(selector).toContain(':root');
    expect(selector).toContain('[data-accent]');
    expect(css).toContain('--primary: var(--qh-accent);');
  });
});
