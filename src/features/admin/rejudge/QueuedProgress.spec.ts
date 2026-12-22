import { flushPromises } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { signedOut } from '@/test/fixtures';
import { mockApi, page } from '@/test/mock-api';
import { mountComponent } from '@/test/mount';
import { QUEUE_POLL_MS } from '../submissions/admin-submissions.queries';
import QueuedProgress from './QueuedProgress.vue';

afterEach(() => vi.useRealTimers());

describe('QueuedProgress', () => {
  it('stops asking once nothing waits for a judge', async () => {
    vi.useFakeTimers();
    const waiting = [2, 0];
    let asked = 0;
    mockApi({
      'GET /auth/me': signedOut,
      'GET /submissions': () => {
        asked += 1;
        return page([], { total: waiting.shift() ?? 0 });
      },
    });
    const wrapper = mountComponent(QueuedProgress, { props: { query: { problem: 'aplusb' } } });
    const pass = async (ms: number) => {
      await vi.advanceTimersByTimeAsync(ms);
      await flushPromises();
    };
    await pass(100);
    expect(wrapper.text()).toContain('2');
    await pass(QUEUE_POLL_MS * 5);
    expect(asked).toBe(2);
  });
});
