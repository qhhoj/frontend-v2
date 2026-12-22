import { flushPromises } from '@vue/test-utils';
import { expect, it } from 'vitest';
import { editableProblem, problemEditingMeta } from '@/test/admin-fixtures/problems';
import { mockApi, ok } from '@/test/mock-api';
import { mountTab } from '@/test/mount-tab';
import ProblemEditorialTab from './ProblemEditorialTab.vue';

it('keeps the release time it was first saved with on the next save', async () => {
  const calls = mockApi({
    'PUT /problems/hcmus41c/editorial': ok({}),
    'POST /problems/render-preview': ok({ html: '' }),
  });
  const { wrapper } = await mountTab(ProblemEditorialTab, {
    problem: editableProblem(),
    meta: problemEditingMeta(),
  });
  const saveWith = async (text: string) => {
    await wrapper.get('textarea').setValue(text);
    await wrapper.get('form').trigger('submit');
    await flushPromises();
  };
  await saveWith('first');
  await new Promise((resolve) => setTimeout(resolve, 5));
  await saveWith('second');

  const [first, second] = calls.filter((call) => call.method === 'PUT').map((call) => call.body);
  expect(second).toMatchObject({ content: 'second' });
  expect((second as { publishOn: string }).publishOn).toBe(
    (first as { publishOn: string }).publishOn,
  );
});
