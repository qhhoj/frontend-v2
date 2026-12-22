/** The text without case and accents: `Đồ thị` becomes `do thi`. */
export const foldText = (text: string): string =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replaceAll('đ', 'd');

/**
 * Whether one of the texts contains what was typed, ignoring case and accents, as the searches of
 * the API do. A blank search matches everything.
 */
export function matchesSearch(typed: string, ...texts: readonly string[]): boolean {
  const needle = foldText(typed.trim());
  return !needle || texts.some((text) => foldText(text).includes(needle));
}
