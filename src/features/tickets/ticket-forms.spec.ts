import { flushPromises } from '@vue/test-utils';
import { expect, it, vi } from 'vitest';
import type { TicketDetail, TicketListQuery } from '@/api/types/tickets';
import { profile, signedIn } from '@/test/fixtures';
import { holdRequest } from '@/test/hold-request';
import { invalid, issue, mockApi, ok } from '@/test/mock-api';
import type { MockHandler } from '@/test/mock-api';
import { mountApp, mountComponent } from '@/test/mount';
import StaffTicketFilters from './StaffTicketFilters.vue';
import TicketNotes from './TicketNotes.vue';
import TicketReply from './TicketReply.vue';
import TicketStaffActions from './TicketStaffActions.vue';

const ticket = {
  id: 't1',
  notes: 'old',
  assignees: [],
  isContributive: false,
  can: { assign: true, editNotes: true, markGood: true },
} as unknown as TicketDetail;

/** The first visit of a page loads its chunk. */
const LAZY = { timeout: 10_000 };
vi.setConfig({ testTimeout: 20_000 });

const openNewTicket = async (routes: Record<string, MockHandler> = {}) => {
  mockApi({ 'GET /auth/me': signedIn(), 'GET /profile': ok(profile()), ...routes });
  const app = await mountApp('/tickets/new');
  await vi.waitFor(() => app.wrapper.get('textarea[name="body"]'), LAZY);
  return app;
};

it('asks before a half-written ticket is left', async () => {
  const { wrapper, router } = await openNewTicket();
  await wrapper.get('textarea[name="body"]').setValue('Test 3 sai');
  await router.push('/tickets?scope=all&open=1');
  await flushPromises();
  expect(router.currentRoute.value.name).toBe('ticket-new');
  expect(document.querySelector('[role="alertdialog"], [role="dialog"]')).not.toBeNull();
});

it('puts a refused link beside its field, and a sent ticket opens without a question', async () => {
  let isRefused = true;
  const { wrapper, router } = await openNewTicket({
    'POST /tickets/general': () =>
      isRefused ? invalid(issue('issueUrl', 'isUrl', 'must be a URL')) : ok({ id: 't1' }),
    'GET /tickets/t1': { status: 404, body: { error: { code: 'not_found', message: '' } } },
  });
  await wrapper.get('input[value="general"]').setValue();
  await wrapper.get('input[name="issueUrl"]').setValue('https://a.example/x');
  await wrapper.get('input[name="title"]').setValue('Title');
  await wrapper.get('textarea[name="body"]').setValue('Body');
  await wrapper.get('form:has(textarea[name="body"])').trigger('submit');
  await flushPromises();
  expect(wrapper.get('input[name="issueUrl"]').attributes('aria-invalid')).toBe('true');

  isRefused = false;
  const release = holdRequest('POST', '/tickets/general');
  await wrapper.get('input[name="issueUrl"]').setValue('https://a.example/y');
  expect(wrapper.get('input[name="issueUrl"]').attributes('aria-invalid')).not.toBe('true');
  await wrapper.get('form:has(textarea[name="body"])').trigger('submit');
  await flushPromises();
  expect(wrapper.get('textarea[name="body"]').attributes('readonly')).toBeDefined();
  release();
  await vi.waitFor(() => expect(router.currentRoute.value.name).toBe('ticket'), LAZY);
});

it('keeps a reply typed while the last one is being sent', async () => {
  mockApi({ 'GET /auth/me': signedIn(), 'POST /tickets/t1/messages': ok({}) });
  const release = holdRequest('POST', '/tickets/t1/messages');
  const wrapper = mountComponent(TicketReply, { props: { ticketId: 't1' } });
  await wrapper.get('textarea').setValue('one');
  await wrapper.get('form').trigger('submit');
  await wrapper.get('textarea').setValue('one and two');
  release();
  await flushPromises();
  expect(wrapper.get('textarea').element.value).toBe('one and two');
});

it.each([
  ['notes', TicketNotes, 'textarea', { notes: 'a' }],
  ['assignees', TicketStaffActions, 'input', { assignees: [{ id: '1', username: 'a' }] }],
] as const)('keeps %s typed during a save', async (_name, component, field, saved) => {
  mockApi({ 'GET /auth/me': signedIn(), 'PATCH /tickets/t1': ok({}) });
  const release = holdRequest('PATCH', '/tickets/t1');
  const wrapper = mountComponent(component, { props: { ticket } });
  await wrapper.get(field).setValue('a');
  await wrapper.get('form').trigger('submit');
  await wrapper.get(field).setValue('a b');
  release();
  await flushPromises();
  await wrapper.setProps({ ticket: { ...ticket, ...saved } } as object);
  expect(wrapper.get<HTMLInputElement>(field).element.value).toBe('a b');
});

it('stays on the page of the list when a filter loses focus unchanged', async () => {
  const filters: TicketListQuery = { own: false, user: ['an'], assignee: [], page: 3 };
  mockApi({ 'GET /auth/me': signedIn() });
  const wrapper = mountComponent(StaffTicketFilters, { props: { filters } });
  const push = vi.spyOn(wrapper.vm.$router, 'push').mockResolvedValue(undefined);
  await wrapper.get('input[name="user"]').trigger('blur');
  expect(push).not.toHaveBeenCalled();
  await wrapper.get('input[name="user"]').setValue('binh');
  await wrapper.get('input[name="user"]').trigger('blur');
  expect(push).toHaveBeenCalledTimes(1);
});
