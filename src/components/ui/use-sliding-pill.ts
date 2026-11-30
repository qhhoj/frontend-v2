import { nextTick, onBeforeUnmount, onMounted, watch } from 'vue';
import type { Ref, WatchSource } from 'vue';

const REMEMBER_MS = 2000;
/** The bar's height in px: `.t-tabs-bar` in theme/transitions/tabs-sliding.css. */
const BAR_HEIGHT = 2;
const remembered = new Map<
  string,
  { x: number; y: number; width: number; height: number; at: number }
>();
interface SlidingOptions {
  mode?: 'pill' | 'bar';
  remember?: () => string | undefined;
}

/**
 * transitions.dev 16 (tabs sliding), the JS half: writes the active segment's offset and size onto the pill element, and the CSS
 * (theme/transitions/tabs-sliding.css) tweens it. `container` must be positioned (the segments' offsetParent). The first position
 * and every resize are written without a transition. A wrapped row (two lines of segments) works because the pill moves on
 * both axes. With no active segment the pill stays hidden.
 * `mode: 'bar'` is the underline variant: the element is a 2 px bar that slides along the bottom edge of the active segment (it
 * writes the offset and the width, not the height). `remember` (a key) keeps the last position for 2 s across a remount, so a
 * strip of link tabs, which a click rebuilds on the next page, still slides from the previous tab to the new one.
 */
export function useSlidingPill(
  container: Ref<HTMLElement | null | undefined>,
  pill: Ref<HTMLElement | null | undefined>,
  activeSelector: string,
  sources: WatchSource[],
  { mode = 'pill', remember }: SlidingOptions = {},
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
    const place = (box: { x: number; y: number; width: number; height: number }) => {
      element.style.transform = `translate(${box.x}px, ${box.y}px)`;
      element.style.width = `${box.width}px`;
      if (mode === 'pill') element.style.height = `${box.height}px`;
    };
    const target = {
      x: active.offsetLeft,
      // The bar sits on the segment's bottom edge, inside the strip (the strip clips what lies below it).
      y:
        mode === 'bar'
          ? Math.min(active.offsetTop + active.offsetHeight, box.clientHeight) - BAR_HEIGHT
          : active.offsetTop,
      width: active.offsetWidth,
      height: active.offsetHeight,
    };
    const key = remember?.();
    const before = key ? remembered.get(key) : undefined;
    if (key) remembered.set(key, { ...target, at: Date.now() });
    const slideFromBefore =
      !wasReady && animate === false && before && Date.now() - before.at < REMEMBER_MS;
    const snap = !animate || !wasReady;
    if (snap) element.style.transition = 'none';
    // A remounted strip starts where the previous one ended, then slides to the new tab.
    place(slideFromBefore && before ? before : target);
    element.setAttribute('data-ready', '');
    if (snap) {
      void element.offsetWidth;
      element.style.transition = '';
    }
    if (slideFromBefore) {
      void element.offsetWidth;
      place(target);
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
