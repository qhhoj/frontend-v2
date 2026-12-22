import { flushPromises } from '@vue/test-utils';
import { expect, it } from 'vitest';
import { contestItem, signedOut } from '@/test/fixtures';
import { mockApi, page } from '@/test/mock-api';
import { mountComponent } from '@/test/mount';
import RunningContestsCard from './RunningContestsCard.vue';

it('counts every running contest, not only the two it lists', async () => {
  const items = [contestItem({ key: 'a' }), contestItem({ key: 'b' })];
  mockApi({ 'GET /auth/me': signedOut, 'GET /contests': page(items, { pageSize: 2, total: 5 }) });
  const wrapper = mountComponent(RunningContestsCard);
  await flushPromises();
  expect(wrapper.findAll('li')).toHaveLength(2);
  expect(wrapper.text()).toMatch(/đang diễn ra\s*5/i);
});
