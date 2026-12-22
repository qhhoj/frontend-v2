import { flushPromises } from '@vue/test-utils';
import { shallowRef } from 'vue';
import { expect, it } from 'vitest';
import { editableProblem } from '@/test/admin-fixtures/problems';
import { mockApi, ok } from '@/test/mock-api';
import { mountSetup } from '@/test/mount-tab';
import { useStatementDrafts } from './use-statement-drafts';

const SAVE = 'PUT /problems/hcmus41c/translations/vi';

it('keeps text typed while a save is on its way as an unsaved change', async () => {
  const problem = shallowRef(editableProblem());
  const calls = mockApi({ [SAVE]: ok({}) });
  const { result: tab } = await mountSetup(() => useStatementDrafts(() => problem.value));
  tab.current.value.description = 'sent text';
  const saving = tab.save();
  tab.current.value.description = 'sent text, and more';
  await saving;

  expect(calls[0]!.body).toMatchObject({ description: 'sent text' });
  expect(tab.dirtyCount.value).toBe(1);
  await tab.save();
  expect(calls[1]!.body).toMatchObject({ description: 'sent text, and more' });
  expect(tab.dirtyCount.value).toBe(0);
});

it('discards back to the text that was sent', async () => {
  const problem = shallowRef(editableProblem());
  mockApi({ [SAVE]: ok({}) });
  const { result: tab } = await mountSetup(() => useStatementDrafts(() => problem.value));
  tab.current.value.description = 'sent text';
  const saving = tab.save();
  tab.current.value.description = 'later text';
  await saving;
  tab.discard();
  expect(tab.current.value.description).toBe('sent text');
});

it('leaves the drafts of another problem alone when a save ends late', async () => {
  const problem = shallowRef(editableProblem());
  mockApi({ [SAVE]: ok({}) });
  const { result: tab, router } = await mountSetup(() => useStatementDrafts(() => problem.value));
  tab.current.value.description = 'sent text';
  const saving = tab.save();
  await router.push('/problems/other');
  problem.value = editableProblem({ code: 'other' });
  await flushPromises();
  await saving;
  expect(tab.current.value.description).toBe(
    editableProblem().editor!.translations[0]!.description,
  );
  expect(tab.dirtyCount.value).toBe(0);
});
