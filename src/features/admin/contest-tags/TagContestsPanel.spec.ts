import { flushPromises } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';
import type { ContestTag } from '@/api/types/contest-tags';
import { signedOut } from '@/test/fixtures';
import { mockApi, page } from '@/test/mock-api';
import { mountComponent } from '@/test/mount';
import TagContestsPanel from './TagContestsPanel.vue';

const tag: ContestTag = {
  slug: 'hcmus',
  name: 'HCMUS',
  color: 'tag-1',
  description: '',
  order: 0,
  contestCount: 101,
};

describe('TagContestsPanel', () => {
  it('reaches the contests past the first hundred', async () => {
    const contests = Array.from({ length: 101 }, (_item, index) => ({
      key: `c${index + 1}`,
      name: '',
    }));
    mockApi({
      'GET /auth/me': signedOut,
      'GET /contests': ({ query }) => {
        const number = Number(query.get('page') ?? 1);
        const items = contests.slice((number - 1) * 100, number * 100);
        return page(items, { page: number, pageSize: 100, total: 101 });
      },
    });
    const wrapper = mountComponent(TagContestsPanel, { props: { tag, visible: true } });
    await wrapper.vm.$router.push('/');
    await flushPromises();
    expect(document.body.textContent).toContain('c100');
    expect(document.body.textContent).not.toContain('c101');
    document.body.querySelector<HTMLElement>('nav a[href*="tagPage=2"]')?.click();
    await vi.waitFor(() => expect(document.body.textContent).toContain('c101'));
  });
});
