import { matchesSearch } from '@/lib/matches-search';

/** One row a settings search can show, with every text that names it (key, label, hint, its block's title and help). */
export interface SearchableRow {
  key: string;
  texts: readonly string[];
}

/** The rows that a settings search shows, or `null` for a blank term: then the page shows its tabs. */
export function settingSearchHits(
  term: string,
  rows: readonly SearchableRow[],
): ReadonlySet<string> | null {
  if (!term.trim()) return null;
  return new Set(rows.filter(({ texts }) => matchesSearch(term, ...texts)).map(({ key }) => key));
}
