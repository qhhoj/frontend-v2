import { onBeforeUnmount, watch } from 'vue';
import type { Ref } from 'vue';

/** Room left above a pinned bar, so a focused field is not flush with its edge. */
const GAP_PX = 16;

/**
 * Keeps the page's `scroll-padding-bottom` at the height of a bar pinned to the bottom, so that the
 * browser never scrolls a focused field under it.
 * `isPinned` covers a bar that is sticky only at some widths.
 */
export function useBottomScrollPadding(
  bar: Readonly<Ref<HTMLElement | null>>,
  isPinned: (bar: HTMLElement) => boolean = () => true,
  onFollow: () => void = () => {},
): void {
  const root = document.documentElement;
  const previousPadding = root.style.scrollPaddingBottom;
  let observer: ResizeObserver | undefined;
  const follow = () => {
    const element = bar.value;
    if (!element || !isPinned(element)) {
      root.style.scrollPaddingBottom = previousPadding;
      return;
    }
    root.style.scrollPaddingBottom = `${element.offsetHeight + GAP_PX}px`;
    onFollow();
  };
  watch(
    bar,
    (element) => {
      observer?.disconnect();
      observer = undefined;
      follow();
      if (element && typeof ResizeObserver === 'function') {
        observer = new ResizeObserver(follow);
        observer.observe(element);
      }
    },
    { immediate: true, flush: 'post' },
  );
  onBeforeUnmount(() => {
    observer?.disconnect();
    root.style.scrollPaddingBottom = previousPadding;
  });
}
