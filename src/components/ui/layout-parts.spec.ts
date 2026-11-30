import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { i18n } from '@/i18n';
import PageSection from './PageSection.vue';
import SplitLayout from './SplitLayout.vue';

const plugins = [i18n];

describe('SplitLayout', () => {
  it('renders the main column and a named rail that comes first below lg', () => {
    const wrapper = mount(SplitLayout, {
      props: { asideLabel: 'Hành động' },
      slots: { default: '<p>Đề bài</p>', aside: '<p>Nộp bài</p>' },
      global: { plugins },
    });
    expect(wrapper.text()).toContain('Đề bài');
    const aside = wrapper.find('aside');
    expect(aside.attributes('aria-label')).toBe('Hành động');
    expect(aside.text()).toBe('Nộp bài');
    expect(aside.classes()).toContain('order-1');
  });

  it('falls back to the common label, keeps the rail last on request and omits an empty rail', () => {
    const last = mount(SplitLayout, {
      props: { asideFirstBelowLg: false },
      slots: { default: '<p>A</p>', aside: '<p>B</p>' },
      global: { plugins },
    });
    expect(last.find('aside').attributes('aria-label')).toBeTruthy();
    expect(last.find('aside').classes()).not.toContain('order-1');
    const alone = mount(SplitLayout, { slots: { default: '<p>A</p>' }, global: { plugins } });
    expect(alone.find('aside').exists()).toBe(false);
  });
});

describe('PageSection', () => {
  it('names the section by its h2, shows the count and the actions', () => {
    const wrapper = mount(PageSection, {
      props: { title: 'Bài viết mới', count: 3 },
      slots: { default: '<p>Hàng</p>', actions: '<a href="/x">Xem tất cả</a>' },
      global: { plugins },
    });
    const heading = wrapper.find('h2');
    expect(heading.text()).toBe('Bài viết mới');
    expect(wrapper.find('section').attributes('aria-labelledby')).toBe(heading.attributes('id'));
    expect(wrapper.text()).toContain('3');
    expect(wrapper.find('a').text()).toBe('Xem tất cả');
  });

  it('draws no count chip or actions when none are given', () => {
    const wrapper = mount(PageSection, { props: { title: 'Tiêu đề' }, global: { plugins } });
    expect(wrapper.text()).toBe('Tiêu đề');
  });
});
