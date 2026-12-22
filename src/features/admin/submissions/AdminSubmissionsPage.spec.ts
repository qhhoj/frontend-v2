import { flushPromises } from '@vue/test-utils';
import { beforeEach, describe, expect, it } from 'vitest';
import { problemMeta, signedOut, submissionItem } from '@/test/fixtures';
import { holdRequests } from '@/test/admin-fixtures/hold-requests';
import { mockApi, ok, page } from '@/test/mock-api';
import type { ApiCall } from '@/test/mock-api';
import { mountComponent } from '@/test/mount';
import AdminSubmissionsPage from './AdminSubmissionsPage.vue';

const TOTAL = 300;
let batches: ApiCall[];
beforeEach(() => {
  batches = [];
  const answer = (call: ApiCall) => {
    batches.push(call);
    const count = (call.body as { ids?: string[] }).ids?.length ?? TOTAL;
    return ok({ count, allowed: true, sample: [], problems: 1, contests: 0 });
  };
  mockApi({
    'GET /auth/me': signedOut,
    'GET /problems/meta': ok(problemMeta()),
    'GET /submissions': ({ query }) =>
      query.get('user')
        ? page([submissionItem({ id: 'other-1' }), submissionItem({ id: 'other-2' })], {
            total: TOTAL,
          })
        : page([submissionItem({ id: 'sub-1' }), submissionItem({ id: 'sub-2' })], {
            total: TOTAL,
          }),
    'POST /submissions/rejudge': answer,
    'POST /submissions/rescore': answer,
  });
});

/** The page with two of 300 matching rows shown. */
async function openPage() {
  const wrapper = mountComponent(AdminSubmissionsPage);
  await flushPromises();
  const boxes = () => wrapper.findAll<HTMLElement>('[data-slot="checkbox"]');
  /** The first box is the header's "whole page". */
  const tickPage = () => tick(0);
  async function tick(index: number) {
    await boxes()[index]!.trigger('click');
    await flushPromises();
  }
  /** The last button with this text: a dialog's own button comes after the page's. */
  async function press(text: string) {
    const buttons = [...document.body.querySelectorAll('button')];
    const matches = buttons.filter((button) => button.textContent?.includes(text));
    matches.at(-1)!.click();
    await flushPromises();
  }
  const dialogText = () => document.body.querySelector('[role="alertdialog"]')?.textContent ?? '';
  return { wrapper, tick, tickPage, press, dialogText };
}

describe('AdminSubmissionsPage', () => {
  it('leaves out a row unticked after "every match" was chosen', async () => {
    const { wrapper, tick, tickPage, press, dialogText } = await openPage();
    await tickPage();
    await press('Chọn cả 300');
    await tick(1);
    expect(wrapper.text()).not.toContain('Đã chọn cả 300');
    await press('Chấm lại');
    expect(dialogText()).toContain('1 bài nộp đã chọn');
    await press('Chấm lại');
    expect(batches.map((call) => call.body)).toEqual([
      { ids: ['sub-2'], dryRun: true },
      { ids: ['sub-2'] },
    ]);
  });

  it('sends the filter while "every match" stands', async () => {
    const { tickPage, press } = await openPage();
    await tickPage();
    await press('Chọn cả 300');
    await press('Chấm lại');
    await press('Chấm lại');
    expect(batches.map((call) => call.body)).toEqual([{ dryRun: true }, {}]);
  });

  it('drops rows of the old filter that were ticked while the new list loaded', async () => {
    const { wrapper, tick, press } = await openPage();
    const list = holdRequests('/submissions?');
    await wrapper.vm.$router.push({ query: { user: 'other' } });
    await flushPromises();
    await tick(1);
    await list.release();
    await tick(2);
    await press('Tính lại điểm');
    expect(batches.map((call) => call.body)).toEqual([{ ids: ['other-2'], dryRun: true }]);
  });
});
