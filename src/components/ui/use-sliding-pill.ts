import { nextTick, onBeforeUnmount, onMounted, watch } from 'vue';
import type { Ref, WatchSource } from 'vue';

/**
 * transitions.dev 16 (tabs sliding), the JS half: writes the active segment's offset and size onto the pill element, and the CSS
 * (theme/transitions/tabs-sliding.css) tweens it. `container` must be positioned (the segments' offsetParent). The first position
 * and every resize are written without a transition. A wrapped row (two lines of segments) works because the pill moves on
 * both axes. With no active segment the pill stays hidden.
 */
export function useSlidingPill(
  container: Ref<HTMLElement | null | undefined>,
  pill: Ref<HTMLElement | null | undefined>,
  activeSelector: string,
  sources: WatchSource[],
) {
  function moveTo(animate: boolean) {
    const box = container.value;
    const element = pill.value;
    if (!box || !element) return;
    const active = box.querySelector<HTMLElement>(activeSelector);
    if (!active || active.offsetWidth === 0) {
      element.removeAttribute('data-ready');
      return;
    }
    const wasReady = element.hasAttribute('data-ready');
    const snap = !animate || !wasReady;
    if (snap) element.style.transition = 'none';
    element.style.transform = `translate(${active.offsetLeft}px, ${active.offsetTop}px)`;
    element.style.width = `${active.offsetWidth}px`;
    element.style.height = `${active.offsetHeight}px`;
    element.setAttribute('data-ready', '');
    if (snap) {
      void element.offsetWidth;
      element.style.transition = '';
    }
  }

  let observer: ResizeObserver | undefined;
  onMounted(() => {
    moveTo(false);
    if (typeof ResizeObserver === 'undefined' || !container.value) return;
    observer = new ResizeObserver(() => moveTo(false));
    observer.observe(container.value);
  });
  onBeforeUnmount(() => observer?.disconnect());
  watch(sources, () => void nextTick(() => moveTo(true)), { flush: 'post' });
  return { moveTo };
}
