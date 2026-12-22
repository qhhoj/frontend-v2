import { describe, expect, it } from 'vitest';
import { highlightParts } from './index-search';

/** The text with its hits in brackets. */
const marked = (text: string, query: string) =>
  highlightParts(text, query)
    .map((part) => (part.isHit ? `[${part.text}]` : part.text))
    .join('');

describe('highlightParts', () => {
  it('marks every hit, whatever its case and accents', () => {
    expect(marked('Cây khung, cây cầu', 'cay')).toBe('[Cây] khung, [cây] cầu');
    expect(marked('Xep hang', 'xếp')).toBe('[Xep] hang');
    expect(marked('Xếp hàng'.normalize('NFD'), 'hang')).toBe('Xếp [hàng]');
  });

  it('reads the query literally', () => {
    expect(marked('C++ (a.b)', '.')).toBe('C++ (a[.]b)');
  });

  it('marks nothing without a query or a hit', () => {
    expect(marked('Cây khung', '')).toBe('Cây khung');
    expect(marked('Cây khung', 'xep')).toBe('Cây khung');
  });
});
