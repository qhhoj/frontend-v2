import { flushPromises } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { editableContest } from '@/test/admin-fixtures/contests';
import { holdRequests } from '@/test/admin-fixtures/hold-requests';
import { sessionUser, signedIn } from '@/test/fixtures';
import { mockApi, ok } from '@/test/mock-api';
import { mountComponent } from '@/test/mount';
import ContestProblemOpsCard from './ContestProblemOpsCard.vue';

const staff = signedIn({ user: sessionUser({ permissions: ['judge.rejudge_submission'] }) });
const counted = (count: number) => ok({ count, dryRun: true, allowed: true, sample: [] });

const dialog = () => document.body.querySelector('[role="alertdialog"]');
const confirmButton = () => dialog()!.querySelector<HTMLElement>('button[type="submit"]')!;

async function openCard() {
  const wrapper = mountComponent(ContestProblemOpsCard, { props: { contest: editableContest() } });
  await flushPromises();
  const openRejudge = async () => {
    const buttons = wrapper.findAll('section button');
    await buttons.find((button) => button.text() === 'Chấm lại bài…')!.trigger('click');
    await flushPromises();
  };
  return { wrapper, openRejudge };
}

describe('ContestProblemOpsCard', () => {
  it('never offers the count of the problem picked before', async () => {
    const calls = mockApi({
      'GET /auth/me': staff,
      'POST /contests/r42/problems/r42a/rejudge': counted(3),
      'POST /contests/r42/problems/r42b/rejudge': counted(500),
    });
    const { wrapper, openRejudge } = await openCard();
    const first = holdRequests('/r42a/rejudge');
    await openRejudge();
    dialog()!.querySelector<HTMLElement>('button:not([type="submit"])')!.click();
    await flushPromises();
    await wrapper.get('select').setValue('r42b');
    await openRejudge();
    await first.release();
    expect(dialog()!.textContent).toContain('500 bài nộp của r42b');
    confirmButton().click();
    await flushPromises();
    expect(calls.filter((call) => call.method === 'POST').map((call) => call.body)).toContainEqual({
      force: false,
    });
  });

  it('confirms nothing when no submission would be rejudged', async () => {
    const calls = mockApi({
      'GET /auth/me': staff,
      'POST /contests/r42/problems/r42a/rejudge': counted(0),
    });
    const { openRejudge } = await openCard();
    await openRejudge();
    confirmButton().click();
    await flushPromises();
    expect(calls.filter((call) => call.method === 'POST')).toHaveLength(1);
  });
});
