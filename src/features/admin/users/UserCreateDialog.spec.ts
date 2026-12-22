import { flushPromises } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { signedIn } from '@/test/fixtures';
import type { ApiCall, MockHandler } from '@/test/mock-api';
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

/** Accounts created with a generated password each. */
const created = (call: ApiCall) =>
  ok(
    (call.body as { users: { username: string }[] }).users.map(({ username }) => ({
      id: username,
      username,
      status: 'created',
      generatedPassword: `secret-${username}`,
      invited: false,
      issues: [],
    })),
  );
const closeButton = () => find('[role=dialog] button[aria-label="Đóng"], [data-slot=dialog-close]');
const click = async (button: HTMLElement) => {
  button.click();
  await flushPromises();
};

describe('generated passwords', () => {
  it('stay on screen when another account is created', async () => {
    await openDialog({ 'POST /admin/users': created });
    await type('#create-username', 'user_02');
    await submit();
    await type('#create-username', 'user_03');
    await submit();
    expect(document.body.textContent).toContain('secret-user_02');
    expect(document.body.textContent).toContain('secret-user_03');
  });

  it('stay on screen when a file is sent again, which sends only the rows without an account', async () => {
    let requests = 0;
    const { created: sent } = await openDialog({
      'POST /admin/users': (call) =>
        (requests += 1) === 2 ? fail(429, 'rate_limited') : created(call),
    });
    const names = Array.from({ length: 101 }, (_unused, index) => `user_${index}`);
    find<HTMLInputElement>('input[value=csv]').click();
    await flushPromises();
    await type('#create-csv', ['username', ...names].join('\n'));
    await submit();
    await submit();
    expect(sent()).toHaveLength(3);
    expect(sent().at(-1)!.body).toMatchObject({ users: [{ username: 'user_100' }] });
    expect(document.body.textContent).toContain('secret-user_0');
    expect(document.body.textContent).toContain('secret-user_100');
  });

  it('are asked about before the dialog closes', async () => {
    const { wrapper } = await openDialog({ 'POST /admin/users': created });
    await type('#create-username', 'user_02');
    await submit();
    await click(closeButton());
    expect(wrapper.emitted('update:visible')).toBeUndefined();
    await click(find('[role=alertdialog] button[type=submit]'));
    expect(wrapper.emitted('update:visible')).toEqual([[false]]);
  });
});
