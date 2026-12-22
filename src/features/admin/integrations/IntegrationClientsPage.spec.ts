import { flushPromises } from '@vue/test-utils';
import { expect, it } from 'vitest';
import { signedIn } from '@/test/fixtures';
import { mockApi, ok, page } from '@/test/mock-api';
import { mountComponent } from '@/test/mount';
import IntegrationClientsPage from './IntegrationClientsPage.vue';

const CLIENT = {
  id: 'client-1',
  name: 'Sync',
  scopes: [],
  allowedCidrs: [],
  actsAs: null,
  createdBy: null,
  createdAt: '2026-01-01T00:00:00.000Z',
  expiresAt: null,
  lastUsedAt: null,
  revokedAt: null,
  key: 'shown-once',
};

it('shows a new key even when the drawer is closed while it is made', async () => {
  const buttonNamed = (text: string) =>
    [...document.querySelectorAll('button')].find((button) => button.textContent?.trim() === text)!;
  mockApi({
    'GET /auth/me': signedIn(),
    'GET /integration-clients': page([]),
    'POST /integration-clients': () => {
      buttonNamed('Hủy').click();
      return ok(CLIENT);
    },
  });
  const wrapper = mountComponent(IntegrationClientsPage);
  await flushPromises();
  await wrapper.get('button').trigger('click');
  await flushPromises();
  document
    .querySelector('[data-testid=integration-form]')!
    .dispatchEvent(new Event('submit', { cancelable: true }));
  await flushPromises();
  await new Promise((resolve) => setTimeout(resolve, 0));
  await flushPromises();
  const shown = [...document.querySelectorAll('input')].map((input) => input.value);
  expect(document.body.textContent + shown.join()).toContain('shown-once');
});
