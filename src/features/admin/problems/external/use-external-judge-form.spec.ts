import { flushPromises } from '@vue/test-utils';
import { shallowRef } from 'vue';
import { expect, it } from 'vitest';
import type { ExternalJudgeLinkState } from '@/api/types/external-judge';
import { LANG_CPP20, LANG_PY3 } from '@/test/admin-fixtures/problems';
import { mockApi, ok } from '@/test/mock-api';
import { mountSetup } from '../mount-tab';
import { useExternalJudgeForm } from './use-external-judge-form';

const remote = (remoteId: string, languageId: string) => ({
  languageId,
  remoteId,
  remoteName: `Remote ${remoteId}`,
});
const linked = (link: object = {}): ExternalJudgeLinkState =>
  ({
    connected: true,
    link: {
      isActive: true,
      oj: 'HDU',
      problemId: '1000',
      title: 'A + B',
      languages: [remote('1', LANG_CPP20)],
      verifiedAt: null,
      ...link,
    },
  }) as ExternalJudgeLinkState;
const LINK = '/problems/hcmus41c/external-judge';

async function openForm(state = linked()) {
  const stored = shallowRef<ExternalJudgeLinkState | undefined>(state);
  const { result: tab } = await mountSetup(() =>
    useExternalJudgeForm(
      () => 'hcmus41c',
      () => stored.value,
    ),
  );
  return { stored, tab };
}

it('keeps an unsaved mapping when the stored link is read again', async () => {
  const { stored, tab } = await openForm();
  expect(tab.dirtyCount.value).toBe(0);
  tab.mapping.value = { '1': LANG_PY3 };
  expect(tab.dirtyCount.value).toBe(1);
  stored.value = linked({ title: 'New title' });
  await flushPromises();
  expect(tab.mapping.value).toEqual({ '1': LANG_PY3 });
});

it('follows the stored link while nothing was edited', async () => {
  const { stored, tab } = await openForm();
  stored.value = linked({ problemId: '1001' });
  await flushPromises();
  expect(tab.form.problemId).toBe('1001');
  expect(tab.dirtyCount.value).toBe(0);
});

it('keeps an edit made while a save is on its way', async () => {
  const calls = mockApi({ [`PUT ${LINK}`]: ok(linked()) });
  const { stored, tab } = await openForm();
  tab.form.problemId = '1001';
  const saving = tab.save();
  tab.form.problemId = '1002';
  await saving;
  stored.value = linked({ problemId: '1001' });
  await flushPromises();
  expect(calls[0]!.body).toMatchObject({ problemId: '1001' });
  expect(tab.form.problemId).toBe('1002');
  expect(tab.dirtyCount.value).toBe(1);
});

it('empties the form once the link is removed', async () => {
  mockApi({ [`DELETE ${LINK}`]: ok({}) });
  const { stored, tab } = await openForm();
  tab.form.problemId = '1001';
  await tab.remove.run(undefined);
  stored.value = { connected: true, link: null };
  await flushPromises();
  expect(tab.form.problemId).toBe('');
  expect(tab.dirtyCount.value).toBe(0);
});

it('needs a mapped language only while the link is active', async () => {
  const { tab } = await openForm();
  expect(tab.canSave.value).toBe(true);
  tab.mapping.value = { '1': '' };
  expect(tab.canSave.value).toBe(false);
  await tab.save();
  tab.form.isActive = false;
  expect(tab.canSave.value).toBe(true);
});
