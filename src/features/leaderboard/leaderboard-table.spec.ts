import { flushPromises } from '@vue/test-utils';
import { expect, it, vi } from 'vitest';
import type { LeaderboardEntry } from '@/api/types/users';
import { signedOut } from '@/test/fixtures';
import { mockApi } from '@/test/mock-api';
import { mountComponent } from '@/test/mount';
import LeaderboardTable from './LeaderboardTable.vue';

const entry = (username: string, rank: number): LeaderboardEntry =>
  ({
    id: username,
    username,
    displayName: username,
    displayRank: 'user',
    organization: null,
    contributionPoints: 0,
    performancePoints: 0,
    points: 0,
    problemCount: 0,
    rank,
    rating: 1500,
  }) as LeaderboardEntry;

it('brings the row of the link into view once, when it arrives, and not on later reads', async () => {
  mockApi({ 'GET /auth/me': signedOut });
  const props = { sort: 'rating', viewerName: null, loading: false, error: null, meta: undefined };
  const wrapper = mountComponent(LeaderboardTable, {
    props: { ...props, entries: [entry('an', 1)] },
  });
  await wrapper.vm.$router.push('/#user-binh');
  await flushPromises();
  const scroll = vi.mocked(Element.prototype.scrollIntoView);
  scroll.mockClear();
  await wrapper.setProps({ entries: [entry('an', 1), entry('binh', 2)] });
  await flushPromises();
  expect(scroll).toHaveBeenCalledTimes(1);
  await wrapper.setProps({ entries: [entry('an', 1), entry('binh', 2)] });
  await flushPromises();
  expect(scroll).toHaveBeenCalledTimes(1);
});
