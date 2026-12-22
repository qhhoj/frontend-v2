import { defineComponent, ref } from 'vue';
import { flushPromises } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';
import { useAccountCacheSync } from '@/features/shell/use-account-cache';
import { useSessionStore } from '@/stores/session.store';
import {
  CPP17_ID,
  PY3_ID,
  problemDetail,
  sessionResponse,
  submissionDetail,
} from '@/test/fixtures';
import { mockApi, ok } from '@/test/mock-api';
import { mountComponent } from '@/test/mount';
import { useSubmitForm } from './use-submit-form';

vi.mock('@/features/account/profile.queries', async () => {
  const { ref: createRef } = await import('vue');
  return { useProfileQuery: () => ({ data: createRef(undefined) }) };
});

const accountOf = (id: string) => ({ ...sessionResponse().user!, id });

/** Opens a problem's submit form as `userId`, as the page does on every visit. */
function openForm(userId: string, code = 'duongdi', resubmitId: string | null = null) {
  let form!: ReturnType<typeof useSubmitForm>;
  const wrapper = mountComponent(
    defineComponent({
      setup() {
        useSessionStore().$patch({ user: accountOf(userId), status: 'authenticated' });
        form = useSubmitForm(ref(problemDetail({ code })), ref(resubmitId));
        return () => null;
      },
    }),
  );
  return { form, leave: () => wrapper.unmount() };
}
const type = async (form: ReturnType<typeof useSubmitForm>, text: string) => {
  form.source.value = text;
  await flushPromises();
};
const acceptedSubmit = {
  'POST /problems/duongdi/submit': ok({ id: 'sub-9' }),
  'GET /submissions/sub-9': ok(submissionDetail({ id: 'sub-9' })),
};

describe('typed code is kept until it is submitted', () => {
  it('comes back after another problem was opened, which never shows it', async () => {
    const first = openForm('ann');
    await type(first.form, 'int a;');
    first.leave();
    const other = openForm('ann', 'tong');
    expect(other.form.source.value).toContain('int main');
    other.leave();
    expect(openForm('ann').form.source.value).toBe('int a;');
  });
  it('comes back in the language it was typed in', async () => {
    const first = openForm('ann');
    first.form.setLanguage(PY3_ID);
    await type(first.form, 'print(1)');
    first.leave();
    openForm('ann', 'tong').form.setLanguage(CPP17_ID); // the browser now remembers C++
    const { form } = openForm('ann');
    await flushPromises();
    expect(form.languageId.value).toBe(PY3_ID);
    expect(form.source.value).toBe('print(1)');
  });
  it('is never shown to another account', async () => {
    await type(openForm('ann').form, 'int a;');
    expect(openForm('bob').form.source.value).toContain('int main');
  });
  it('is not brought back once cleared', async () => {
    const first = openForm('ann');
    await type(first.form, 'int a;');
    await type(first.form, '');
    first.leave();
    expect(openForm('ann').form.source.value).toContain('int main');
  });
});

describe('a language switch', () => {
  it('takes the code along, and leaves no copy under the old language', async () => {
    const { form, leave } = openForm('ann');
    await type(form, 'print(1)');
    form.setLanguage(PY3_ID);
    await flushPromises();
    expect(form.source.value).toBe('print(1)');
    leave();
    const again = openForm('ann');
    again.form.setLanguage(CPP17_ID);
    await flushPromises();
    expect(again.form.source.value).toBe('print(1)');
  });
  it('shows the code already kept for that language, and the first one on the way back', async () => {
    localStorage.setItem(`qhhoj.submit.draft.ann.duongdi.${PY3_ID}`, 'print(1)');
    localStorage.setItem(`qhhoj.submit.draft.ann.duongdi.${CPP17_ID}`, 'int a;');
    const { form } = openForm('ann');
    expect(form.source.value).toBe('int a;');
    form.setLanguage(PY3_ID);
    await flushPromises();
    expect(form.source.value).toBe('print(1)');
    form.setLanguage(CPP17_ID);
    await flushPromises();
    expect(form.source.value).toBe('int a;');
  });
});

describe('submitting', () => {
  it('does not bring submitted code back as unsent', async () => {
    mockApi(acceptedSubmit);
    const { form, leave } = openForm('ann');
    await type(form, 'int a;');
    await form.submitNow();
    expect(form.source.value).toBe('int a;');
    leave();
    expect(openForm('ann').form.source.value).toContain('int main');
  });
  it('keeps what was typed while the submission was on its way', async () => {
    mockApi(acceptedSubmit);
    const { form, leave } = openForm('ann');
    await type(form, 'int a;');
    const sending = form.submitNow();
    form.source.value = 'int a, b;';
    await sending;
    leave();
    expect(openForm('ann').form.source.value).toBe('int a, b;');
  });
  it('forgets the code sent even when the viewer left before the answer', async () => {
    mockApi(acceptedSubmit);
    const { form, leave } = openForm('ann');
    await type(form, 'int a;');
    const sending = form.submitNow();
    leave();
    await sending;
    expect(openForm('ann').form.source.value).toContain('int main');
  });
});

describe('resubmitting', () => {
  it('shows the earlier submission instead of the kept code, which stays until the viewer edits', async () => {
    mockApi({
      'GET /submissions/sub-1': ok(submissionDetail({ id: 'sub-1' })),
      'GET /submissions/sub-1/source': ok({ id: 'sub-1', source: 'int old;' }),
    });
    const first = openForm('ann');
    await type(first.form, 'int a;');
    first.leave();
    const again = openForm('ann', 'duongdi', 'sub-1');
    await vi.waitFor(() => expect(again.form.source.value).toBe('int old;'));
    again.leave();
    expect(openForm('ann').form.source.value).toBe('int a;');
  });
});

describe('the end of a session', () => {
  function openShell(userId: string) {
    let session!: ReturnType<typeof useSessionStore>;
    mountComponent(
      defineComponent({
        setup() {
          session = useSessionStore();
          session.$patch({ user: accountOf(userId), status: 'authenticated' });
          useAccountCacheSync();
          return () => null;
        },
      }),
    );
    return session;
  }
  it('signing out removes the kept code from the browser', async () => {
    mockApi({ 'POST /auth/logout': ok(null) });
    await type(openForm('ann').form, 'int a;');
    const session = openShell('ann');
    await session.logout();
    await flushPromises();
    expect(JSON.stringify(localStorage)).not.toContain('int a;');
  });
  it('an expired session keeps it for the same account, and another account signing in removes it', async () => {
    await type(openForm('ann').form, 'int a;');
    const session = openShell('ann');
    session.$patch({ user: null, status: 'anonymous', sessionLostCount: 1 });
    await flushPromises();
    expect(openForm('ann').form.source.value).toBe('int a;');
    session.$patch({ user: accountOf('bob'), status: 'authenticated' });
    await flushPromises();
    expect(JSON.stringify(localStorage)).not.toContain('int a;');
  });
});
