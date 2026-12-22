import { nextTick } from 'vue';
import { afterEach, expect, it, vi } from 'vitest';
import type { NotificationItem } from '@/api/types/notifications';
import { mountComponent } from '@/test/mount';
import NotificationList from './NotificationList.vue';

afterEach(() => vi.useRealTimers());

it('moves the ages and the day groups on while the list stays open', async () => {
  vi.useFakeTimers({ now: new Date(2026, 4, 5, 23, 50) });
  const item = {
    id: 'n1',
    kind: 'system',
    title: 'x',
    body: 'y',
    count: 1,
    priority: 'normal',
    unread: false,
    lastActivityAt: new Date(2026, 4, 5, 23, 45).toISOString(),
  } as unknown as NotificationItem;
  const wrapper = mountComponent(NotificationList, {
    props: { items: [item], canMarkRead: false, isStale: () => false },
  });
  const age = wrapper.get('time').text();
  expect(wrapper.get('h2').text()).toBe('Hôm nay');
  await vi.advanceTimersByTimeAsync(5 * 60_000);
  await nextTick();
  expect(wrapper.get('time').text()).not.toBe(age);
  await vi.advanceTimersByTimeAsync(10 * 60_000);
  await nextTick();
  expect(wrapper.get('h2').text()).toBe('Trước đó');
});
