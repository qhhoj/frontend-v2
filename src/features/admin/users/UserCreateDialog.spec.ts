import { flushPromises } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { signedIn } from '@/test/fixtures';
import type { MockHandler } from '@/test/mock-api';
import { fail, mockApi, ok } from '@/test/mock-api';
import { mountComponent } from '@/test/mount';
import UserCreateDialog from './UserCreateDialog.vue';

const ORGANIZATION = { id: '0192a000-0000-7000-8000-0000000000e1', slug: 'hcmus' };

/** The dialog is teleported to the body, so it is read from the document. */
const find = <T extends HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
async function type(selector: string, value: string) {
  const input = find<HTMLInputElement>(selector);
  input.value = value;
  input.dispatchEvent(new Event('input', { bubbles: true }));
  await flushPromises();
}
async function submit() {
  find('form').dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
  await flushPromises();
}

async function openDialog(routes: Record<string, MockHandler>) {
  const calls = mockApi({ 'GET /auth/me': signedIn(), ...routes });
  const wrapper = mountComponent(UserCreateDialog, { props: { visible: true } });
  await flushPromises();
  const created = () => calls.filter((call) => call.path === '/admin/users');
  return { wrapper, created };
}
const ORGANIZATION_BOX = 'input[aria-autocomplete]';

describe('an organization typed but not added yet', () => {
  it('is added by the save', async () => {
    const { created } = await openDialog({
      'GET /organizations/hcmus': ok(ORGANIZATION),
      'GET /organizations': ok([]),
      'POST /admin/users': ok([]),
    });
    await type('#create-username', 'user_02');
    await type(ORGANIZATION_BOX, 'hcmus');
    await submit();
    expect(created().map((call) => call.body)).toEqual([
      { users: [{ username: 'user_02' }], organizationId: ORGANIZATION.id },
    ]);
  });

  it('stops the save and gets the focus when it does not exist', async () => {
    const { created } = await openDialog({ 'GET /organizations/nope': fail(404, 'not_found') });
    await type('#create-username', 'user_02');
    await type(ORGANIZATION_BOX, 'nope');
    await submit();
    expect(created()).toEqual([]);
    expect(document.activeElement).toBe(find(ORGANIZATION_BOX));
    expect(find<HTMLInputElement>(ORGANIZATION_BOX).value).toBe('nope');
  });
});
