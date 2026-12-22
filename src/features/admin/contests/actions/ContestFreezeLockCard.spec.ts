import { flushPromises } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { editableContest } from '@/test/admin-fixtures/contests';
import { signedOut } from '@/test/fixtures';
import { mockApi } from '@/test/mock-api';
import { mountComponent } from '@/test/mount';
import ContestFreezeLockCard from './ContestFreezeLockCard.vue';

describe('ContestFreezeLockCard', () => {
  it('writes the lock time in the site time zone, as the form does', async () => {
    mockApi({ 'GET /auth/me': signedOut });
    const contest = editableContest({}, { lockedAfter: '2020-01-02T18:30:00.000Z' });
    const wrapper = mountComponent(ContestFreezeLockCard, { props: { contest } });
    await flushPromises();
    expect(wrapper.text()).toContain('03/01/2020 01:30');
  });
});
