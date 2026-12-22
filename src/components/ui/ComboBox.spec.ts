import { flushPromises } from '@vue/test-utils';
import { expect, it } from 'vitest';
import { mountComponent } from '@/test/mount';
import ComboBox from './ComboBox.vue';

const option = (label: string) => ({ value: label, label });
const shownOptions = () =>
  [...document.querySelectorAll('[role="option"]')]
    .filter((item) => !item.closest('[hidden]'))
    .map((item) => item.textContent?.trim());

async function openAndSearch(
  options: { value: string; label: string }[],
  text: string,
  emptyFilterMessage?: string,
) {
  const wrapper = mountComponent(ComboBox, {
    props: { options, filter: true, emptyFilterMessage },
  });
  await wrapper.find('button').trigger('click');
  await flushPromises();
  const box = document.querySelector<HTMLInputElement>('[data-slot="command-input"]')!;
  box.value = text;
  box.dispatchEvent(new Event('input', { bubbles: true }));
  await flushPromises();
  return wrapper;
}

it('shows the rows a server search brings after the text was typed', async () => {
  const wrapper = await openAndSearch([option('aa'), option('bb')], 'zz', 'Không có');
  expect(shownOptions()).toEqual([]);
  await wrapper.setProps({ options: [option('zz 1'), option('zz 2')] } as object);
  await flushPromises();
  expect(shownOptions()).toEqual(['zz 1', 'zz 2']);
  expect(document.body.textContent).not.toContain('Không có');
});

it('says nothing was found once the new rows do not match either', async () => {
  const wrapper = await openAndSearch([option('zz 1'), option('bb')], 'zz', 'Không có');
  expect(shownOptions()).toEqual(['zz 1']);
  await wrapper.setProps({ options: [option('cc'), option('dd')] } as object);
  await flushPromises();
  expect(shownOptions()).toEqual([]);
  expect(document.body.textContent).toContain('Không có');
});

it('says that nothing matches when its caller gives no text, but not while it still loads', async () => {
  const wrapper = await openAndSearch([option('aa')], 'zz');
  expect(document.body.textContent).toContain('Không có kết quả nào khớp');
  await wrapper.setProps({ loading: true } as object);
  expect(document.body.textContent).not.toContain('Không có kết quả nào khớp');
});
