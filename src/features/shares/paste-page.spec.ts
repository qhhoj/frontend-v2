import { flushPromises } from '@vue/test-utils';
import { beforeEach, expect, it } from 'vitest';
import { problemMeta, profile, signedIn } from '@/test/fixtures';
import { holdRequest } from '@/test/hold-request';
import { mockApi, ok } from '@/test/mock-api';
import { mountComponent } from '@/test/mount';
import { PASTE_DRAFT_KEY } from './paste-draft';
import PastePage from './PastePage.vue';

const storeDraft = (userId: string | null) =>
  localStorage.setItem(
    PASTE_DRAFT_KEY,
    JSON.stringify({ source: 'print(1)', title: 'Mine', languageId: null, expiry: '7d', userId }),
  );
const stored = () => JSON.parse(localStorage.getItem(PASTE_DRAFT_KEY) ?? 'null');
const openPaste = async () => {
  mockApi({
    'GET /auth/me': signedIn(),
    'GET /profile': ok(profile()),
    'GET /problems/meta': ok(problemMeta()),
    'POST /shares/pastes': ok({ code: 'abc' }),
    'GET /shares/abc': { status: 404, body: { error: { code: 'not_found', message: '' } } },
  });
  const wrapper = mountComponent(PastePage, { stubs: { CodeEditor: true } });
  await wrapper.vm.$router.push('/paste');
  await flushPromises();
  return wrapper;
};
beforeEach(() => localStorage.clear());

it("leaves another account's draft alone when nothing was typed", async () => {
  storeDraft('someone-else');
  const wrapper = await openPaste();
  expect(wrapper.get('input').element.value).toBe('');
  wrapper.unmount();
  expect(stored()).toMatchObject({ title: 'Mine', userId: 'someone-else' });
});

it('forgets the draft once its link exists, but keeps what was typed since', async () => {
  storeDraft(null);
  let wrapper = await openPaste();
  await wrapper.get('form').trigger('submit');
  await flushPromises();
  wrapper.unmount();
  expect(stored()).toBeNull();

  storeDraft(null);
  wrapper = await openPaste();
  const release = holdRequest('POST', '/shares/pastes');
  await wrapper.get('form').trigger('submit');
  await flushPromises();
  await wrapper.get('input').setValue('Mine, second part');
  release();
  await flushPromises();
  wrapper.unmount();
  expect(stored()).toMatchObject({ title: 'Mine, second part' });
});
