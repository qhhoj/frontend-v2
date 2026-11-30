import { mount } from '@vue/test-utils';
import { createPinia } from 'pinia';
import { describe, expect, it } from 'vitest';
import { i18n } from '@/i18n';
import AnimatedNumber from './AnimatedNumber.vue';
import IconButton from './IconButton.vue';
import SuccessCheck from './SuccessCheck.vue';
import TextSwap from './TextSwap.vue';
import Tooltip from './Tooltip.vue';

const plugins = [createPinia(), i18n];

describe('AnimatedNumber', () => {
  it('prints the formatted value, and animates a later change with one full text for assistive tech', async () => {
    const wrapper = mount(AnimatedNumber, {
      props: { value: 1284, formatter: (value: number) => String(value) },
      global: { plugins },
    });
    expect(wrapper.text()).toBe('1284');
    expect(wrapper.find('.sr-only').exists()).toBe(false);
    await wrapper.setProps({ value: 1305, variant: 'pop' });
    expect(wrapper.find('.sr-only').text()).toBe('1305');
    expect(wrapper.find('[aria-hidden="true"]').exists()).toBe(true);
  });
});

describe('TextSwap', () => {
  it('holds the new text at once and keeps the old one as an aria-hidden copy', async () => {
    const wrapper = mount(TextSwap, { props: { text: 'Nộp bài' } });
    await wrapper.setProps({ text: 'Đang nộp…' });
    expect(wrapper.find('.t-text-swap-new').text()).toBe('Đang nộp…');
    expect(wrapper.find('.t-text-swap-old').attributes('aria-hidden')).toBe('true');
  });
});

describe('SuccessCheck', () => {
  it('is decorative without a label and an image with one', () => {
    expect(mount(SuccessCheck).attributes('aria-hidden')).toBe('true');
    expect(mount(SuccessCheck, { props: { label: 'Đã lưu' } }).attributes('role')).toBe('img');
  });
});

describe('Tooltip and IconButton', () => {
  it('render their trigger alone without a provider', () => {
    const wrapper = mount(Tooltip, {
      props: { label: 'Gợi ý' },
      slots: { default: '<button>Nút</button>' },
    });
    expect(wrapper.html()).toContain('<button>Nút</button>');
  });

  it('keep aria-label, drop the native title, and the button stays the root element', () => {
    const wrapper = mount(IconButton, { props: { label: 'Đóng' }, global: { plugins } });
    expect(wrapper.element.tagName).toBe('BUTTON');
    expect(wrapper.attributes('aria-label')).toBe('Đóng');
    expect(wrapper.attributes('title')).toBeUndefined();
  });
});
