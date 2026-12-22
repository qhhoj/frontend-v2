import { flushPromises } from '@vue/test-utils';
import { expect, it } from 'vitest';
import type { Setting } from '@/api/types/settings-admin';
import { signedIn } from '@/test/fixtures';
import { mockApi } from '@/test/mock-api';
import { mountComponent } from '@/test/mount';
import SettingBlock from './SettingBlock.vue';
import { shownBlocksOf } from './setting-blocks';

const SECRET: Setting = {
  key: 'mail.smtpUrl',
  value: { set: true },
  default: { set: false },
  isDefault: false,
  hasSecret: true,
  description: '',
  updatedAt: null,
  updatedBy: null,
};

it('counts a secret as changed once something is typed, and discard closes its box', async () => {
  mockApi({ 'GET /auth/me': signedIn() });
  const wrapper = mountComponent(SettingBlock, { props: { block: shownBlocksOf([SECRET])[0] } });
  await flushPromises();
  const replace = wrapper.findAll('button').find((button) => button.text() === 'Thay thế')!;
  await replace.trigger('click');
  expect(wrapper.emitted('dirty')).toEqual([[0]]);
  const box = () => wrapper.find('input[type=password]');
  await box().setValue('typed');
  expect(wrapper.emitted('dirty')).toEqual([[0], [1]]);
  await box().setValue('');
  (wrapper.vm as unknown as { discard: () => void }).discard();
  await flushPromises();
  expect(box().exists()).toBe(false);
});
