import { vi } from 'vitest';

/** After `mockApi`: requests with this method and path fragment wait for the returned `release`, then get their answer. */
export function holdRequest(method: string, fragment: string): () => void {
  const answer = globalThis.fetch;
  let release = () => {};
  const released = new Promise<void>((resolve) => (release = resolve));
  vi.stubGlobal('fetch', async (input: string, init?: RequestInit) => {
    if ((init?.method ?? 'GET') === method && input.includes(fragment)) await released;
    return answer(input, init);
  });
  return release;
}
