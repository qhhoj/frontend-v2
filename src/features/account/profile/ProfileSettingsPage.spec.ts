import { flushPromises } from '@vue/test-utils';
import type { VueWrapper } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';
import type { ProfileOrganization } from '@/api/types/profile';
import { useSessionStore } from '@/stores/session.store';
import { profile, sessionUser, signedIn, userPage } from '@/test/fixtures';
import { fail, mockApi, ok } from '@/test/mock-api';
import type { MockHandler } from '@/test/mock-api';
import { mountApp } from '@/test/mount';
import { profileKey } from '../profile.queries';

// The first mount loads the whole app.
vi.setConfig({ testTimeout: 30_000 });

const organization = (id: string): ProfileOrganization => ({
  id,
  name: `Tổ chức ${id}`,
  shortName: id,
  slug: id.toLowerCase(),
  isAdmin: false,
  isOpen: true,
});
const [orgA, orgB, orgC] = ['A', 'B', 'C'].map(organization) as [
  ProfileOrganization,
  ProfileOrganization,
  ProfileOrganization,
];
const NAME = '#profile-firstName';

async function openSettings(routes: Record<string, MockHandler>) {
  const calls = mockApi({
    'GET /auth/me': signedIn(),
    'GET /languages': ok([]),
    'GET /problems/meta': ok({ types: [], groups: [], licenses: [], languages: [] }),
    ...routes,
  });
  const app = await mountApp('/settings');
  await flushPromises();
  const patches = () => calls.filter((call) => call.method === 'PATCH').map((call) => call.body);
  return { ...app, patches };
}
const press = async (wrapper: VueWrapper, label: string) => {
  await wrapper.get(`button[aria-label*="${label}"]`).trigger('click');
};
const save = async (wrapper: VueWrapper) => {
  await wrapper.get('form').trigger('submit');
  await flushPromises();
};

const rowNames = (wrapper: VueWrapper) =>
  wrapper.findAll('#profile-organizations strong').map((name) => name.text());

describe('profile settings: organizations', () => {
  it('keeps an organization joined since the page read the profile', async () => {
    let server = [orgA, orgB];
    const { wrapper, patches } = await openSettings({
      'GET /profile': () => ok(profile({ organizations: server })),
      'PATCH /profile': () => ok(profile({ organizations: [orgB, orgA, orgC] })),
    });
    server = [orgA, orgB, orgC];
    await press(wrapper, 'Chuyển Tổ chức B lên');
    await save(wrapper);
    expect(patches()).toEqual([{ organizations: ['B', 'A', 'C'] }]);
    expect(rowNames(wrapper)).toEqual([orgB.name, orgA.name, orgC.name]);
  });

  it('leaves only what the viewer removed', async () => {
    let server = [orgA, orgB];
    const { wrapper, patches } = await openSettings({
      'GET /profile': () => ok(profile({ organizations: server })),
      'PATCH /profile': () => ok(profile({ organizations: [orgB, orgC] })),
    });
    server = [orgA, orgB, orgC];
    await press(wrapper, 'Rời Tổ chức A');
    await save(wrapper);
    expect(patches()).toEqual([{ organizations: ['B', 'C'] }]);
  });

  it('shows a newly joined organization when a newer profile arrives, and keeps the typing', async () => {
    const { wrapper, queryClient, patches } = await openSettings({
      'GET /profile': ok(profile({ organizations: [orgA, orgB] })),
    });
    await wrapper.get(NAME).setValue('Lan');
    await press(wrapper, 'Rời Tổ chức B');
    queryClient.setQueryData(
      profileKey(sessionUser().id),
      profile({ firstName: 'Mai', organizations: [orgA, orgB, orgC] }),
    );
    await flushPromises();
    expect(rowNames(wrapper)).toEqual([orgA.name, orgC.name]);
    expect(wrapper.get<HTMLInputElement>(NAME).element.value).toBe('Lan');
    expect(patches()).toEqual([]);
  });

  it('sends nothing and keeps the draft when the current list cannot be read', async () => {
    let isDown = false;
    const { wrapper, patches } = await openSettings({
      'GET /profile': () =>
        isDown ? fail(500, 'internal') : ok(profile({ organizations: [orgA, orgB] })),
    });
    isDown = true;
    await wrapper.get(NAME).setValue('Lan');
    await press(wrapper, 'Chuyển Tổ chức B lên');
    await save(wrapper);
    expect(patches()).toEqual([]);
    expect(wrapper.get<HTMLInputElement>(NAME).element.value).toBe('Lan');
    expect(rowNames(wrapper)).toEqual([orgB.name, orgA.name]);
    expect(wrapper.find('form [role="alert"]').exists()).toBe(true);
  });
});

describe('profile settings: another account on the same page', () => {
  const OTHER = '0192a000-0000-7000-8000-000000000002';

  it('starts over from the profile of the account now signed in', async () => {
    let firstName = 'Lan';
    const { wrapper } = await openSettings({
      'GET /profile': () => ok(profile({ firstName })),
    });
    await wrapper.get(NAME).setValue('Lan sửa');
    firstName = 'Minh';
    useSessionStore().user = sessionUser({ id: OTHER, username: 'user_02' });
    await flushPromises();
    await flushPromises();
    expect(wrapper.get<HTMLInputElement>(NAME).element.value).toBe('Minh');
  });

  it('ignores the answer of a save the previous account sent', async () => {
    let firstName = 'Lan';
    const { wrapper } = await openSettings({
      'GET /profile': () => ok(profile({ firstName })),
      'PATCH /profile': ok(profile({ firstName: 'Lan sửa' })),
    });
    await wrapper.get(NAME).setValue('Lan sửa');
    const answer = globalThis.fetch;
    let release = () => {};
    const held = new Promise<void>((resolve) => (release = resolve));
    globalThis.fetch = async (input, init) => {
      if (init?.method === 'PATCH') await held;
      return answer(input, init);
    };
    await save(wrapper);
    firstName = 'Minh';
    useSessionStore().user = sessionUser({ id: OTHER, username: 'user_02' });
    await flushPromises();
    release();
    await flushPromises();
    await flushPromises();
    expect(wrapper.get<HTMLInputElement>(NAME).element.value).toBe('Minh');
  });
});

describe('profile settings: public page', () => {
  it('shows the saved text on the public page seen just before', async () => {
    let aboutHtml = '<p>Lời cũ</p>';
    const { wrapper, router } = await openSettings({
      'GET /profile': ok(profile({ firstName: 'Lan' })),
      'GET /users/user_01': () => ok(userPage({ aboutHtml })),
      'GET /users/user_01/ratings': ok([]),
      'GET /users/user_01/activity': ok({
        since: '2025-03-15T12:00:00Z',
        timezone: 'UTC',
        days: {},
      }),
      'PATCH /profile': () => {
        aboutHtml = '<p>Lời mới</p>';
        return ok(profile({ firstName: 'Mai' }));
      },
    });
    await router.push('/users/user_01');
    await flushPromises();
    expect(wrapper.text()).toContain('Lời cũ');
    await router.push('/settings');
    await flushPromises();
    await wrapper.get(NAME).setValue('Mai');
    await save(wrapper);
    await router.push('/users/user_01');
    await flushPromises();
    expect(wrapper.text()).toContain('Lời mới');
  });
});
