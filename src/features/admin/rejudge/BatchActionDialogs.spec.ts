import { flushPromises } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { signedOut } from '@/test/fixtures';
import { mockApi, ok } from '@/test/mock-api';
import { mountComponent } from '@/test/mount';
import BatchActionDialogs from './BatchActionDialogs.vue';

const answer = ok({ count: 1, allowed: true, sample: [], problems: 1, contests: 0 });

describe('BatchActionDialogs', () => {
  it.each(['rejudge', 'rescore'] as const)(
    'confirms the %s it counted, even when the page behind it changes',
    async (action) => {
      const calls = mockApi({
        'GET /auth/me': signedOut,
        'POST /submissions/rejudge': answer,
        'POST /submissions/rescore': answer,
      });
      const wrapper = mountComponent(BatchActionDialogs, {
        props: { body: { ids: ['sub-1'] }, line: 'one' },
      });
      (wrapper.vm as unknown as { open: (name: string) => void }).open(action);
      await flushPromises();
      await wrapper.setProps({ body: { user: 'other' }, line: 'every' } as object);
      const dialog = document.body.querySelector('[role="alertdialog"]')!;
      expect(dialog.textContent).toContain('one');
      dialog.querySelector<HTMLElement>('button[type="submit"]')!.click();
      await flushPromises();
      expect(calls.filter((call) => call.method === 'POST').map((call) => call.body)).toEqual([
        { ids: ['sub-1'], dryRun: true },
        { ids: ['sub-1'] },
      ]);
    },
  );
});
