import { flushPromises } from '@vue/test-utils';
import { expect, it, vi } from 'vitest';
import { signedIn } from '@/test/fixtures';
import { mockApi } from '@/test/mock-api';
import { mountApp } from '@/test/mount';

vi.setConfig({ testTimeout: 30_000 });

it('offers the app code again after the security key was tried', async () => {
  vi.stubGlobal('PublicKeyCredential', { parseRequestOptionsFromJSON: () => ({}) });
  Object.defineProperty(navigator, 'credentials', {
    value: { get: vi.fn() },
    configurable: true,
  });
  mockApi({
    'GET /auth/me': signedIn({
      user: null,
      twoFactorRequired: true,
      twoFactor: { username: 'user_01', methods: ['totp', 'webauthn'] },
    } as never),
    'POST /auth/2fa/webauthn/login/options': {
      status: 500,
      body: { error: { code: 'internal', message: '' } },
    },
  });
  const { wrapper } = await mountApp('/login/2fa');
  await flushPromises();
  const link = (text: string) => wrapper.findAll('button').find((item) => item.text() === text);
  await link('Dùng khóa bảo mật')!.trigger('click');
  await flushPromises();
  expect(link('Dùng mã dự phòng')).toBeDefined();
  await link('Dùng mã từ ứng dụng')!.trigger('click');
  expect(wrapper.find('input[autocomplete="one-time-code"]').exists()).toBe(true);
});
