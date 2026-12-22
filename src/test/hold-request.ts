import { flushPromises } from '@vue/test-utils';
import { vi } from 'vitest';

/**
 * After `mockApi`: requests with this method whose URL contains `fragment` wait until the returned `release` is called.
 * Awaiting `release` also lets the page take in the answers.
 */
export function holdRequest(method: string, fragment: string): () => Promise<unknown> {
  const answer = globalThis.fetch;
  let open = () => {};
  const released = new Promise<void>((resolve) => (open = resolve));
  vi.stubGlobal('fetch', async (input: string, init?: RequestInit) => {
    if ((init?.method ?? 'GET') === method && input.includes(fragment)) await released;
    return answer(input, init);
  });
  return () => {
    open();
    return flushPromises();
  };
}
