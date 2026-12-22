import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { mountComponent } from '@/test/mount';
import FilterBar from './FilterBar.vue';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

it('drops text that was still waiting to be applied when every filter is cleared', async () => {
  const wrapper = mountComponent(FilterBar, {
    props: { search: '', chips: [{ key: 'tag', label: 'dp' }] },
  });
  await wrapper.find('input').setValue('abc');
  await wrapper.findAll('ul button').at(-1)!.trigger('click');
  vi.advanceTimersByTime(1000);
  expect(wrapper.emitted('clear-all')).toHaveLength(1);
  expect(wrapper.emitted('update:search')).toBeUndefined();
  expect(wrapper.find('input').element.value).toBe('');
});
