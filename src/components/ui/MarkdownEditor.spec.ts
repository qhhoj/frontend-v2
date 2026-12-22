import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { WIDE_QUERY } from '@/lib/use-media-query';
import { stubMatchMedia } from '@/test/match-media';
import { mountComponent } from '@/test/mount';
import MarkdownEditor from './MarkdownEditor.vue';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

const preview = vi.fn(() => Promise.resolve(''));
const mountEditor = (props: Record<string, unknown> = {}) =>
  mountComponent(MarkdownEditor, {
    props: { modelValue: 'đề bài', label: 'Đề', preview, ...props },
  });

it('describes the box with the hint on screen, or with the error', async () => {
  const wrapper = mountEditor();
  const description = () =>
    wrapper.find(`[id="${wrapper.find('textarea').attributes('aria-describedby')}"]`).text();
  expect(description()).toContain('Markdown');
  await wrapper.setProps({ error: 'Bắt buộc' } as object);
  expect(description()).toBe('Bắt buộc');
});

it('renders a split editor only while its preview is on screen', async () => {
  const media = stubMatchMedia();
  preview.mockClear();
  mountEditor({ split: true });
  await vi.advanceTimersByTimeAsync(1000);
  expect(preview).not.toHaveBeenCalled();
  media.setQuery(WIDE_QUERY, true);
  await vi.advanceTimersByTimeAsync(1000);
  expect(preview).toHaveBeenCalledTimes(1);
});
