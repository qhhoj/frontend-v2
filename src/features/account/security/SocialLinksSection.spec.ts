import { DOMWrapper, flushPromises } from '@vue/test-utils';
import { expect, it, vi } from 'vitest';
import { profile, signedIn } from '@/test/fixtures';
import { fail, issue, mockApi, ok } from '@/test/mock-api';
import { mountApp } from '@/test/mount';

vi.setConfig({ testTimeout: 30_000 });

const page = () => new DOMWrapper(document.body);
const passwordInput = () => page().get<HTMLInputElement>('[role=alertdialog] input');

it('keeps the dialog with the reason when refused, and closes it once the link is removed', async () => {
  let providers = ['github'];
  let refusal = 'password_incorrect';
  const calls = mockApi({
    'GET /auth/me': signedIn(),
    'GET /profile': ok(profile()),
    'GET /auth/2fa/webauthn/credentials': ok([]),
    'GET /auth/social/links': () => ok({ providers }),
    'DELETE /auth/social/links/github': () => {
      if (refusal === 'password_incorrect')
        return fail(422, 'validation', undefined, [issue('currentPassword', refusal, '')]);
      if (refusal) return fail(409, 'conflict', undefined, [issue('', refusal, '')]);
      providers = [];
      return { status: 204 };
    },
  });
  const { wrapper } = await mountApp('/settings/security');
  await flushPromises();
  await wrapper.get('[data-social-link] button').trigger('click');
  await flushPromises();
  const submit = async (password: string) => {
    await passwordInput().setValue(password);
    await page().get('[role=alertdialog] form').trigger('submit');
    await flushPromises();
  };

  await submit('wrong');
  expect(page().get('[role=alertdialog]').text()).toContain('Mật khẩu hiện tại không đúng');
  expect(document.activeElement).toBe(passwordInput().element);

  refusal = 'password_unusable';
  await submit('secret');
  expect(page().get('[role=alertdialog]').text()).toContain('chưa có mật khẩu');

  refusal = '';
  await submit('secret');
  expect(page().find('[role=alertdialog]').exists()).toBe(false);
  expect(wrapper.find('[data-social-link]').exists()).toBe(false);
  expect(calls.filter((call) => call.method === 'DELETE').at(-1)?.body).toEqual({
    currentPassword: 'secret',
  });
});
