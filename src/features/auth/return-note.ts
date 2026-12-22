import { readStorage, removeStorage, writeStorage } from '@/lib/storage';
import { safeRedirect } from '@/router/safe-redirect';

/**
 * A path kept in browser storage for a sign-in that leaves the page. Only a same-origin path passes
 * (`safeRedirect`), checked again on the way out; `/` is the default and is not kept.
 */
export function returnNote(key: string, ttlMs: number, area?: 'local' | 'session') {
  const clear = () => removeStorage(key, area);
  function keep(redirect: unknown): void {
    const path = safeRedirect(redirect);
    if (path !== '/') writeStorage(key, JSON.stringify({ path, at: Date.now() }), area);
  }
  /** The path once, or null when nothing fresh was kept. */
  function take(): string | null {
    const raw = readStorage(key, area);
    clear();
    if (raw === null) return null;
    try {
      const note = JSON.parse(raw) as { path?: unknown; at?: unknown };
      if (typeof note.at !== 'number' || Date.now() - note.at > ttlMs) return null;
      const path = safeRedirect(note.path);
      return path === '/' ? null : path;
    } catch {
      return null;
    }
  }
  return { keep, take, clear };
}
