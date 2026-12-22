import { expect, it } from 'vitest';
import { ref } from 'vue';
import { loadErrorOf } from './load-error';

it('names the error of the read that has nothing to show, not of a failed refresh', () => {
  const refreshFailed = { data: ref('nội dung'), error: ref(new Error('refresh')) };
  const missing = new Error('missing');
  expect(loadErrorOf(refreshFailed)).toBeNull();
  expect(loadErrorOf(refreshFailed, { data: ref(), error: ref(missing) })).toBe(missing);
});
