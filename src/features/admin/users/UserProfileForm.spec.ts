import { flushPromises } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import type { UserEdit } from '@/api/types/users-admin';
import { signedIn } from '@/test/fixtures';
import type { ApiCall } from '@/test/mock-api';
import { mockApi, ok } from '@/test/mock-api';
import { mountComponent } from '@/test/mount';
import UserProfileForm from './UserProfileForm.vue';

const organization = (id: string) => ({ id, slug: id, name: id, shortName: id, isOpen: true });
const USER: UserEdit = {
  id: 'user-2',
  username: 'user_02',
  displayName: '',
  fullName: 'Name',
  email: 'user02@example.com',
  about: '',
  displayRank: 'user',
  isUnlisted: false,
  mute: false,
  allowTagging: true,
  notes: '',
  banReason: null,
  dateJoined: '2026-01-01T00:00:00.000Z',
  lastLogin: null,
  isActive: true,
  isStaff: false,
  isSuperuser: false,
  hasTwoFactor: false,
  inContest: false,
  organizations: [organization('school-a'), organization('school-b')],
  socialProviders: [],
};

async function openForm(stored: UserEdit = USER, onSave: () => void = () => {}) {
  const calls = mockApi({
    'GET /auth/me': signedIn(),
    'GET /admin/users/user_02/profile': ok(stored),
    'PATCH /admin/users/user_02/profile': (call: ApiCall) => {
      onSave();
      return ok({ ...stored, ...(call.body as object), organizations: stored.organizations });
    },
  });
  const wrapper = mountComponent(UserProfileForm, { props: { user: USER, canEditEmail: true } });
  await flushPromises();
  const sent = () => calls.filter((call) => call.method === 'PATCH').map((call) => call.body);
  const fullName = () => wrapper.get<HTMLInputElement>('#edit-full-name');
  return { wrapper, sent, fullName };
}

describe('the organizations of an account', () => {
  it('keep one joined since the form opened when another is removed', async () => {
    const { wrapper, sent } = await openForm({
      ...USER,
      organizations: [...USER.organizations, organization('joined')],
    });
    const remove = wrapper.findAll('button').find((button) => /school-b/.test(button.html()))!;
    await remove.trigger('click');
    await wrapper.get('form').trigger('submit');
    await flushPromises();
    expect(sent()).toEqual([{ organizations: ['school-a', 'joined'] }]);
  });
});

it('keeps text typed while a save runs', async () => {
  const { wrapper, sent, fullName } = await openForm(USER, () => {
    void wrapper.get('#edit-notes').setValue('Typed since');
  });
  await fullName().setValue('New name');
  await wrapper.get('form').trigger('submit');
  await flushPromises();
  expect(sent()).toEqual([{ fullName: 'New name' }]);
  expect(fullName().element.value).toBe('New name');
  expect(wrapper.get<HTMLTextAreaElement>('#edit-notes').element.value).toBe('Typed since');
});
