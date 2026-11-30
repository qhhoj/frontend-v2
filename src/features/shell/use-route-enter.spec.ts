import { describe, expect, it } from 'vitest';
import type { RouteLocationNormalized } from 'vue-router';
import { isSectionSwitch } from './use-route-enter';

const at = (path: string, params: Record<string, string> = {}) =>
  ({ path, params }) as unknown as RouteLocationNormalized;

describe('isSectionSwitch: a move between the tabs of one page does not enter the page again', () => {
  it('is a tab switch inside one record or one section', () => {
    expect(
      isSectionSwitch(
        at('/contests/abc/standings', { key: 'abc' }),
        at('/contests/abc', { key: 'abc' }),
      ),
    ).toBe(true);
    expect(
      isSectionSwitch(
        at('/users/x/pp', { username: 'x' }),
        at('/users/x/solved', { username: 'x' }),
      ),
    ).toBe(true);
    expect(isSectionSwitch(at('/settings/security'), at('/settings/profile'))).toBe(true);
  });

  it('is a new page when the params differ or nothing is shared', () => {
    expect(
      isSectionSwitch(at('/problems/b', { code: 'b' }), at('/problems/a', { code: 'a' })),
    ).toBe(false);
    expect(isSectionSwitch(at('/contests'), at('/problems'))).toBe(false);
    expect(isSectionSwitch(at('/contests/abc', { key: 'abc' }), at('/contests'))).toBe(false);
    expect(isSectionSwitch(at('/a/b/c'), at('/a/x/y'))).toBe(false);
  });
});
