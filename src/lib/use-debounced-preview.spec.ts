import { flushPromises, mount } from '@vue/test-utils';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { ref } from 'vue';
import { ApiError } from '@/api/client';
import { PREVIEW_DELAY_MS, useDebouncedPreview } from './use-debounced-preview';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

const RETRY_AFTER_S = 20;
const rateLimited = () =>
  new ApiError('rate_limited', 429, '', { retryAfterSeconds: RETRY_AFTER_S });

it('previews the text typed during a rate-limit wait once the wait ends', async () => {
  const text = ref('một');
  const render = vi
    .fn<(markdown: string) => Promise<string>>()
    .mockRejectedValueOnce(rateLimited())
    .mockImplementation((markdown) => Promise.resolve(`<p>${markdown}</p>`));
  const wrapper = mount({
    setup: () => useDebouncedPreview(() => text.value, render),
    template: '<div>{{ html }}</div>',
  });
  await vi.advanceTimersByTimeAsync(PREVIEW_DELAY_MS);
  text.value = 'một hai';
  await flushPromises();
  await vi.advanceTimersByTimeAsync(PREVIEW_DELAY_MS);
  expect(render).toHaveBeenCalledTimes(1);
  await vi.advanceTimersByTimeAsync(RETRY_AFTER_S * 1000);
  expect(render).toHaveBeenCalledTimes(2);
  expect(wrapper.text()).toBe('<p>một hai</p>');
});
