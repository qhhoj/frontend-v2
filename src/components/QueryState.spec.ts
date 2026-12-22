import { useQuery } from '@tanstack/vue-query';
import { flushPromises } from '@vue/test-utils';
import { expect, it, vi } from 'vitest';
import { defineComponent } from 'vue';
import { ApiError } from '@/api/client';
import { mountComponent } from '@/test/mount';
import QueryState from './QueryState.vue';

const read = vi.fn<() => Promise<string>>();
const refused = () => new ApiError('bad_request', 400, '');
const Page = defineComponent({
  components: { QueryState },
  setup: () => useQuery({ queryKey: ['page'], queryFn: read }),
  template: `<QueryState :loading="isPending" :error="error" @retry="refetch()">
    <input />{{ data }}
  </QueryState>
  <button data-testid="refresh" @click="refetch()" />`,
});

it('keeps the loaded content, typed text included, when a refresh fails', async () => {
  read.mockResolvedValueOnce('nội dung').mockRejectedValueOnce(refused());
  const wrapper = mountComponent(Page);
  await flushPromises();
  await wrapper.find('input').setValue('đang gõ');
  await wrapper.find('[data-testid="refresh"]').trigger('click');
  await flushPromises();
  expect(wrapper.find('[role="alert"]').exists()).toBe(false);
  expect(wrapper.find('input').element.value).toBe('đang gõ');
});

it('shows the error, and then the content of a retry, when nothing was loaded', async () => {
  read.mockRejectedValueOnce(refused()).mockResolvedValueOnce('nội dung');
  const wrapper = mountComponent(Page);
  await flushPromises();
  await wrapper.find('[role="alert"] button').trigger('click');
  await flushPromises();
  expect(wrapper.find('[role="alert"]').exists()).toBe(false);
  expect(wrapper.text()).toContain('nội dung');
});
