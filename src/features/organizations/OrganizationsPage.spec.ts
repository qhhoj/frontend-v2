import { flushPromises } from '@vue/test-utils';
import type { VueWrapper } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';
import type { OrganizationListItem } from '@/api/types/organizations';
import { useSessionStore } from '@/stores/session.store';
import { profile, signedIn, userPage } from '@/test/fixtures';
import { mockApi, ok, page } from '@/test/mock-api';
import { mountApp } from '@/test/mount';

vi.setConfig({ testTimeout: 30_000 });

const organization = (index: number, performancePoints: number): OrganizationListItem => ({
  id: `org-${index}`,
  name: `Tổ chức ${index}`,
  shortName: `TC${index}`,
  slug: `to-chuc-${index}`,
  isOpen: false,
  isUnlisted: false,
  memberCount: 1,
  performancePoints,
  problemCodePrefix: '',
  slots: null,
});
/** The API sorts by name; the strongest organization is the last, on the second page. */
const all = Array.from({ length: 101 }, (_item, index) => organization(index, index));
const strongest = all[100]!;

const routes = {
  'GET /auth/me': signedIn(),
  'GET /profile': ok(profile()),
  'GET /organizations': ({ query }: { query: URLSearchParams }) => {
    const start = (Number(query.get('page')) - 1) * 100;
    return page(all.slice(start, start + 100), { pageSize: 100, total: all.length });
  },
  'GET /users/user_01': ok(userPage({ organizations: [strongest] })),
};
const cards = (wrapper: VueWrapper) => wrapper.findAll('[data-testid="organization-card"]');
const pickMine = async (wrapper: VueWrapper) => {
  const segment = wrapper.findAll('button').find((button) => button.text().startsWith('Của tôi'));
  await segment!.trigger('click');
  await flushPromises();
};

describe('organization list', () => {
  it('ranks and filters over every organization, not one page of the list', async () => {
    mockApi(routes);
    const { wrapper } = await mountApp('/organizations');
    await flushPromises();
    expect(cards(wrapper)).toHaveLength(all.length);
    expect(cards(wrapper)[0]!.text()).toContain(strongest.name);
    await pickMine(wrapper);
    expect(cards(wrapper)).toHaveLength(1);
    expect(cards(wrapper)[0]!.text()).toContain('#1');
  });

  it('goes back to the whole list when the viewer signs out with "mine" picked', async () => {
    mockApi(routes);
    const { wrapper } = await mountApp('/organizations');
    await flushPromises();
    await pickMine(wrapper);
    expect(cards(wrapper)).toHaveLength(1);
    useSessionStore().$patch({ user: null, status: 'anonymous' });
    await flushPromises();
    await flushPromises();
    expect(cards(wrapper).length).toBeGreaterThanOrEqual(100);
  });
});
