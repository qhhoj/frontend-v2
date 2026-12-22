import { flushPromises } from '@vue/test-utils';
import { expect, it, vi } from 'vitest';
import UploadButton from '@/components/ui/UploadButton.vue';
import { editableProblem, problemData, problemEditingMeta } from '@/test/admin-fixtures/problems';
import { mockApi, ok } from '@/test/mock-api';
import { mountTab } from '@/test/mount-tab';
import AdminLeaveDialog from '../../ui/form/AdminLeaveDialog.vue';
import type * as ChunkPlan from './chunked-upload/chunk-plan';
import ProblemDataTab from './ProblemDataTab.vue';

// Every archive goes in chunks here, so a small file shows the long upload.
vi.mock('./chunked-upload/chunk-plan', async (load) => ({
  ...(await load<typeof ChunkPlan>()),
  SINGLE_UPLOAD_MAX_BYTES: 0,
}));

it('asks before leaving while a large archive is on its way', async () => {
  mockApi({ 'GET /problems/hcmus41c/data': ok(problemData()) });
  const { wrapper, router } = await mountTab(ProblemDataTab, {
    problem: editableProblem(),
    meta: problemEditingMeta(),
  });
  const file = new File(['zip'], 'tests.zip');
  file.slice = () => ({ arrayBuffer: () => new Promise(() => undefined) }) as unknown as Blob;
  wrapper.findComponent(UploadButton).vm.$emit('picked', file);
  await flushPromises();

  await router.push('/away/hcmus41c');
  const dialog = wrapper.findComponent(AdminLeaveDialog);
  expect(router.currentRoute.value.name).toBe('tab');
  expect(dialog.props('visible')).toBe(true);

  dialog.vm.$emit('leave');
  await flushPromises();
  expect(router.currentRoute.value.name).toBe('away');
});
