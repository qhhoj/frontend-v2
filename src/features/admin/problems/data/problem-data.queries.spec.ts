import { flushPromises } from '@vue/test-utils';
import { expect, it } from 'vitest';
import { ref } from 'vue';
import { mockApi } from '@/test/mock-api';
import { mountSetup } from '@/test/mount-tab';
import { useInitYamlQuery } from './problem-data.queries';

it('reads the file again each time the dialog opens', async () => {
  const isOpen = ref(true);
  const calls = mockApi({ 'GET /problems/hcmus41c/data/init': { body: 'a: 1' } });
  await mountSetup(() => useInitYamlQuery('hcmus41c', isOpen));
  isOpen.value = false;
  await flushPromises();
  isOpen.value = true;
  await flushPromises();
  expect(calls).toHaveLength(2);
});
