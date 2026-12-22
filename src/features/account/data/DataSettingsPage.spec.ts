import { flushPromises } from '@vue/test-utils';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { DataExportStatus } from '@/api/types/account';
import { profile, signedIn } from '@/test/fixtures';
import { mockApi, ok } from '@/test/mock-api';
import { mountApp } from '@/test/mount';

vi.setConfig({ testTimeout: 30_000 });
beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true, now: new Date('2026-03-15T12:00:00Z') });
});
afterEach(() => {
  vi.useRealTimers();
});

const NEXT_AT = '2026-03-15T13:00:00Z';
const status = (): DataExportStatus => {
  const isWaiting = Date.now() < Date.parse(NEXT_AT);
  return {
    state: 'none',
    preparedAt: '2026-03-14T13:00:00Z',
    readyAt: null,
    expiresAt: null,
    size: null,
    nextPrepareAt: isWaiting ? NEXT_AT : null,
    canPrepare: !isWaiting,
  };
};

it('offers a new data export when the wait ends, on a page left open', async () => {
  mockApi({
    'GET /auth/me': signedIn(),
    'GET /profile': ok(profile()),
    'GET /profile/data': () => ok(status()),
  });
  const { wrapper } = await mountApp('/settings/data');
  await flushPromises();
  const button = () => wrapper.get<HTMLButtonElement>('[data-request-export]');
  const isOff = () => button().element.disabled || button().attributes('aria-disabled') === 'true';
  expect(isOff()).toBe(true);
  await vi.advanceTimersByTimeAsync(61 * 60_000);
  await flushPromises();
  expect(isOff()).toBe(false);
});
