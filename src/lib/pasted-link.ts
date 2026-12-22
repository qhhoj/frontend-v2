/**
 * The segment after `/<section>/` in a pasted URL or path, such as `aplusb` in
 * `/problems/aplusb?tab=x`. Null for other text.
 */
export function pastedLinkSegment(text: string, section: string): string | null {
  const pathname = pathOf(text.trim());
  const match = pathname && new RegExp(`^/${section}/([^/]+)`).exec(pathname);
  if (!match) return null;
  try {
    return decodeURIComponent(match[1]!);
  } catch {
    return match[1]!;
  }
}

function pathOf(text: string): string | null {
  if (text.startsWith('/')) return text.split(/[?#]/)[0]!;
  if (!/^https?:\/\//i.test(text)) return null;
  try {
    return new URL(text).pathname;
  } catch {
    return null;
  }
}
