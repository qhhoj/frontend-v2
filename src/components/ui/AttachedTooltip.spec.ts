import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { defineComponent } from 'vue';
import { mountComponent } from '@/test/mount';
import AttachedTooltip from './AttachedTooltip.vue';
import TooltipProvider from './TooltipProvider.vue';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

const Toolbar = defineComponent({
  components: { AttachedTooltip, TooltipProvider },
  template: `<TooltipProvider>
    <button><AttachedTooltip label="Sửa" /></button>
    <button><AttachedTooltip label="Xóa" /></button>
  </TooltipProvider>`,
});
const isShown = (label: string) => document.body.textContent?.includes(label) === true;

it('opens the next tooltip at once when moving along a toolbar', async () => {
  const [first, second] = mountComponent(Toolbar).findAll('button');
  await first!.trigger('pointerenter');
  await vi.advanceTimersByTimeAsync(10);
  expect(isShown('Sửa')).toBe(false);
  await vi.advanceTimersByTimeAsync(300);
  expect(isShown('Sửa')).toBe(true);
  await first!.trigger('pointerleave');
  await second!.trigger('pointerenter');
  await vi.advanceTimersByTimeAsync(10);
  expect(isShown('Xóa')).toBe(true);
});
