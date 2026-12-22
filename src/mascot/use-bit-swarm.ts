import { ref } from 'vue';
import { hopOffset, legStep } from './bit-walk';
import type { Column, Walker } from './bit-walk';

/**
 * The DOM side of walking Bits. Positions go straight to the elements as transforms, and only the
 * leg frame goes through Vue.
 */

/** The viewport a fixed layer covers: measured without the scrollbar. */
export const viewportSize = () => ({
  width: document.documentElement.clientWidth,
  height: document.documentElement.clientHeight,
});

/** The content box of the `data-page-column` element, or null on a layout without one. */
export function pageColumn(): Column | null {
  const element = document.querySelector<HTMLElement>('[data-page-column]');
  if (!element) return null;
  const box = element.getBoundingClientRect();
  const style = getComputedStyle(element);
  return {
    left: box.left + parseFloat(style.paddingLeft),
    right: box.right - parseFloat(style.paddingRight),
  };
}

/**
 * `place` moves a Bit and turns it to face its way. `clear` returns the boxes to their CSS
 * position.
 */
export function useBitPlacement() {
  const legSteps = ref<boolean[]>([]);
  const elements: Array<HTMLElement | null> = [];

  /** A template ref callback for Bit `index`: takes the element or the `SwarmBit` instance. */
  const bind = (index: number) => (target: unknown) => {
    const element = target && typeof target === 'object' && '$el' in target ? target.$el : target;
    elements[index] = element instanceof HTMLElement ? element : null;
  };

  function place(index: number, walker: Walker) {
    const element = elements[index];
    if (!element) return;
    element.style.transform = `translate(${walker.x}px, ${walker.y + hopOffset(walker.hopMsLeft)}px)`;
    const flipper = element.firstElementChild as HTMLElement | null;
    if (flipper) flipper.style.transform = walker.facing < 0 ? 'scaleX(-1)' : 'none';
    const stepping = legStep(walker.travelled);
    if (legSteps.value[index] !== stepping) legSteps.value[index] = stepping;
  }

  function clear() {
    elements.forEach((element) => {
      if (!element) return;
      element.style.transform = '';
      const flipper = element.firstElementChild as HTMLElement | null;
      if (flipper) flipper.style.transform = '';
    });
  }

  return { legSteps, elements, bind, place, clear };
}

/**
 * `tick` gets 0 on the first frame after a start, and `stop` forgets the clock, so that a restart
 * never jumps.
 */
export function useFrameLoop(tick: (frameMs: number) => void) {
  let frameId = 0;
  let lastTimestamp: number | null = null;

  function frame(timestamp: number) {
    const frameMs = lastTimestamp === null ? 0 : timestamp - lastTimestamp;
    lastTimestamp = timestamp;
    frameId = requestAnimationFrame(frame);
    tick(frameMs);
  }

  function start() {
    if (!frameId && !document.hidden) frameId = requestAnimationFrame(frame);
  }

  function stop() {
    if (frameId) cancelAnimationFrame(frameId);
    frameId = 0;
    lastTimestamp = null;
  }

  return { start, stop };
}
