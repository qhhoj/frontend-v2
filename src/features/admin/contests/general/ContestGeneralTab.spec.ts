import { flushPromises } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';
import { editableContest } from '@/test/admin-fixtures/contests';
import { signedOut } from '@/test/fixtures';
import { mockApi, page } from '@/test/mock-api';
import { mountComponent } from '@/test/mount';
import ContestGeneralTab from './ContestGeneralTab.vue';

describe('ContestGeneralTab', () => {
  it('has nothing to save after trying another format and going back', async () => {
    mockApi({ 'GET /auth/me': signedOut, 'GET /contest-tags': page([]) });
    const contest = editableContest({ formatName: 'icpc', formatConfig: { penalty: 40 } });
    const wrapper = mountComponent(ContestGeneralTab, { props: { contest } });
    await flushPromises();
    const pick = (name: string) => wrapper.get(`[role="radio"][value="${name}"]`).trigger('click');
    await pick('ioi');
    expect(wrapper.text()).toContain('chưa lưu');
    await pick('icpc');
    await vi.waitFor(() => expect(wrapper.text()).not.toContain('chưa lưu'));
  });
});
