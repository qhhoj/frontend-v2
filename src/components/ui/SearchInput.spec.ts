import { expect, it } from 'vitest';
import { mountComponent } from '@/test/mount';
import SearchInput from './SearchInput.vue';

it('empties the box at once on clear, so the next key starts a new search', async () => {
  const wrapper = mountComponent(SearchInput, { props: { label: 'Tìm', modelValue: 'abc' } });
  const box = wrapper.find('input');
  await wrapper.find('button').trigger('click');
  expect(box.element.value).toBe('');
  expect(document.activeElement).toBe(box.element);
  await box.setValue(`${box.element.value}x`);
  expect(wrapper.emitted('update:modelValue')).toEqual([[''], ['x']]);
});
