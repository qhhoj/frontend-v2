const FALLBACK = '/';

/**
 * The `redirect` query is user input, so only a same-origin path passes. `//`, backslashes and
 * control characters give `/`.
 */
export function safeRedirect(value: unknown): string {
  if (typeof value !== 'string' || !value.startsWith('/')) return FALLBACK;
  if (value.startsWith('//') || /[\\\u0000-\u001f\u007f]/.test(value)) return FALLBACK;
  return value;
}
