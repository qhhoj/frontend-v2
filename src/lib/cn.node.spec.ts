import { describe, expect, it } from 'vitest';
import { cn } from 'cn';

describe('cn', () => {
  it('keeps a named type size beside a text colour', () => {
    expect(cn('text-meta', 'text-muted-foreground')).toBe('text-meta text-muted-foreground');
  });
  it('lets a named type size replace a stock one', () => {
    expect(cn('text-sm', 'text-meta')).toBe('text-meta');
  });
  it('lets a role radius replace a stock one', () => {
    expect(cn('rounded-md', 'rounded-control')).toBe('rounded-control');
  });
});
