import { describe, expect, it } from 'vitest';
import { expiryPreview } from './ranking-link';

describe('expiryPreview', () => {
  it('names the end of the link in the site time zone', () => {
    const form = { status: 'public', expiryMode: 'D', expiryAmount: 1, expiresAt: '' } as const;
    const text = expiryPreview(form, new Date('2026-10-08T18:30:00Z'), 'vi');
    expect(text).toContain('10/10/2026');
  });
});
