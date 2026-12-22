import { mount } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { i18n } from '@/i18n';
import type { DiffRow } from '@/lib/line-diff';
import { COMPACT_LIST_QUERY } from '@/lib/use-media-query';
import { stubMatchMedia } from '@/test/match-media';
import SourceDiff from './SourceDiff.vue';

const ROWS: DiffRow[] = [
  {
    kind: 'changed',
    left: { number: 1, text: 'int a = 1;' },
    right: { number: 1, text: 'int a = 2;' },
    isMoved: false,
    isWhitespaceOnly: false,
  },
];
const mountDiff = () => mount(SourceDiff, { props: { rows: ROWS }, global: { plugins: [i18n] } });

afterEach(() => vi.unstubAllGlobals());

describe('SourceDiff', () => {
  it('draws only the side-by-side table on a wide screen', () => {
    stubMatchMedia();
    const rows = mountDiff().findAll('tbody tr');
    expect(rows.map((row) => row.attributes('data-kind'))).toEqual(['changed']);
  });

  it('draws only the one-column table on a phone', () => {
    stubMatchMedia().setQuery(COMPACT_LIST_QUERY, true);
    const rows = mountDiff().findAll('tbody tr');
    expect(rows.map((row) => row.attributes('data-kind'))).toEqual(['removed', 'added']);
    expect(rows.map((row) => row.get('[data-word]').text())).toEqual(['1', '2']);
  });
});
