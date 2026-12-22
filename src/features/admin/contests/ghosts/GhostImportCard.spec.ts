import { flushPromises } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { holdRequests } from '@/test/admin-fixtures/hold-requests';
import { signedOut } from '@/test/fixtures';
import { mockApi, ok } from '@/test/mock-api';
import { mountComponent } from '@/test/mount';
import GhostImportCard from './GhostImportCard.vue';

describe('GhostImportCard', () => {
  it('asks for a new preview when the names were hidden while the last one was on its way', async () => {
    const calls = mockApi({
      'GET /auth/me': signedOut,
      'PUT /contests/r42/ghosts': ok({ ghosts: [], stored: false }),
    });
    const wrapper = mountComponent(GhostImportCard, {
      props: { contestKey: 'r42', currentCount: 0 },
    });
    const button = (text: string) =>
      wrapper.findAll('button').find((item) => item.text() === text)!;
    const picker = wrapper.get<HTMLInputElement>('input[type="file"]');
    Object.defineProperty(picker.element, 'files', {
      value: [new File(['label,a\nx,1\n'], 'board.csv', { type: 'text/csv' })],
    });
    await picker.trigger('change');
    await flushPromises();
    const preview = holdRequests('/ghosts');
    await button('Xem trước').trigger('click');
    await wrapper.get('[role="switch"]').trigger('click');
    await preview.release();
    await button('Thay thế bộ ghost').trigger('click');
    await flushPromises();
    expect(calls.filter((call) => call.method === 'PUT')).toHaveLength(1);

    await button('Xem trước').trigger('click');
    await flushPromises();
    await button('Thay thế bộ ghost').trigger('click');
    await flushPromises();
    const sent = calls.filter((call) => call.method === 'PUT').map((call) => call.body);
    expect(sent.slice(1)).toMatchObject([
      { anonymize: true, dryRun: true },
      { anonymize: true, dryRun: false },
    ]);
  });
});
