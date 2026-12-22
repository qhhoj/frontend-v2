import { flushPromises } from '@vue/test-utils';
import { vi } from 'vitest';

/** After `mockApi`: requests whose URL contains `fragment` wait until `release()`, so a test can act before the answer. */
export function holdRequests(fragment: string) {
  const answer = globalThis.fetch;
  const waiting: (() => void)[] = [];
  let isHeld = true;
  vi.stubGlobal('fetch', async (input: string, init?: RequestInit) => {
    if (isHeld && String(input).includes(fragment))
      await new Promise<void>((resolve) => waiting.push(resolve));
    return answer(input, init);
  });
  return {
    async release() {
      isHeld = false;
      waiting.splice(0).forEach((resolve) => resolve());
      await flushPromises();
    },
  };
}
