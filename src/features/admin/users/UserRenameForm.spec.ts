import { flushPromises } from '@vue/test-utils';
import { expect, it } from 'vitest';
import { signedIn } from '@/test/fixtures';
import { mockApi } from '@/test/mock-api';
import { mountComponent } from '@/test/mount';
import UserRenameForm from './UserRenameForm.vue';

it('does not rename while another tab of the drawer has unsaved edits', async () => {
  const calls = mockApi({ 'GET /auth/me': signedIn() });
  const wrapper = mountComponent(UserRenameForm, {
    props: { username: 'user_02', hasUnsavedEdits: true },
  });
  await wrapper.get('#edit-username').setValue('user_03');
  await wrapper.get('form').trigger('submit');
  await flushPromises();
  expect(calls.filter((call) => call.method !== 'GET')).toEqual([]);
  expect(wrapper.get('button').attributes('aria-disabled')).toBe('true');
});
