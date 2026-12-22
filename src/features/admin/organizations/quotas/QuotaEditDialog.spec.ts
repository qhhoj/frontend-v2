import { flushPromises } from '@vue/test-utils';
import { defineComponent, h, ref } from 'vue';
import { expect, it } from 'vitest';
import { signedIn } from '@/test/fixtures';
import { fail, mockApi, ok } from '@/test/mock-api';
import { mountComponent } from '@/test/mount';
import QuotaEditDialog from './QuotaEditDialog.vue';

const meter = { used: 0, limit: 100 };
const usage = {
  quota: { monthlyCredits: null, storageBytes: null, judgingMs: null },
  unlimited: false,
  credits: meter,
  storage: meter,
  judging: meter,
};

it('opens without the refusal of the organization edited before', async () => {
  mockApi({
    'GET /auth/me': signedIn(),
    'GET /organizations/one/usage': ok(usage),
    'GET /organizations/two/usage': ok(usage),
    'PATCH /organizations/one/quota': fail(500, 'internal'),
  });
  const slug = ref('one');
  const visible = ref(true);
  mountComponent(
    defineComponent(
      () => () =>
        h(QuotaEditDialog, { slug: slug.value, name: slug.value, visible: visible.value }),
    ),
  );
  await flushPromises();
  const refusal = () => document.querySelector('[role=alertdialog] [role=alert]');
  const box = document.querySelector<HTMLInputElement>('#quota-credits')!;
  box.value = '5';
  box.dispatchEvent(new Event('input'));
  await flushPromises();
  document
    .querySelector('[role=alertdialog] form')!
    .dispatchEvent(new Event('submit', { cancelable: true }));
  await flushPromises();
  expect(refusal()).not.toBeNull();
  visible.value = false;
  await flushPromises();
  slug.value = 'two';
  visible.value = true;
  await flushPromises();
  expect(document.querySelector('[role=alertdialog]')).not.toBeNull();
  expect(refusal()).toBeNull();
});
