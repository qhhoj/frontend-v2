import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import type { Ref } from 'vue';
import { useMotionOff } from '@/lib/use-motion-off';
import type { BitLoop } from './bit-frames';

type VisibilityListener = (visible: boolean) => void;

/** One IntersectionObserver for every Bit on the page; it exists only while some Bit is watched. */
const watched = new Map<Element, VisibilityListener>();
let sharedObserver: IntersectionObserver | undefined;

const watchVisibility = (element: Element, listener: VisibilityListener) => {
  watched.set(element, listener);
  if (typeof IntersectionObserver !== 'function') return;
  sharedObserver ??= new IntersectionObserver((entries) => {
    for (const entry of entries) watched.get(entry.target)?.(entry.isIntersecting);
  });
  sharedObserver.observe(element);
};
const unwatchVisibility = (element: Element) => {
  watched.delete(element);
  sharedObserver?.unobserve(element);
  if (watched.size) return;
  sharedObserver?.disconnect();
  sharedObserver = undefined;
};

/**
 * Returns the frame index. The timer stops off screen, in a hidden tab and when motion is off.
 * Motion off also resets to frame 0.
 */
export function useSpriteLoop(loop: () => BitLoop, target: Ref<Element | null>) {
  const frameIndex = ref(0);
  const reducedMotion = useMotionOff();
  const onScreen = ref(true);
  const tabVisible = ref(typeof document === 'undefined' || document.visibilityState !== 'hidden');
  const isRunning = computed(() => !reducedMotion.value && onScreen.value && tabVisible.value);
  let timerId: ReturnType<typeof setTimeout> | undefined;

  const scheduleNext = () => {
    timerId = setTimeout(() => {
      frameIndex.value = (frameIndex.value + 1) % loop().frames.length;
      scheduleNext();
    }, loop().frameMs[frameIndex.value]);
  };
  const stop = () => {
    clearTimeout(timerId);
    timerId = undefined;
  };
  const onVisibilityChange = () => {
    tabVisible.value = document.visibilityState !== 'hidden';
  };

  watch(
    isRunning,
    (running) => {
      stop();
      if (running) scheduleNext();
      else if (reducedMotion.value) frameIndex.value = 0;
    },
    { immediate: true },
  );
  watch(loop, () => {
    frameIndex.value = 0;
    stop();
    if (isRunning.value) scheduleNext();
  });
  onMounted(() => {
    document.addEventListener('visibilitychange', onVisibilityChange);
    if (target.value) watchVisibility(target.value, (visible) => (onScreen.value = visible));
  });
  onBeforeUnmount(() => {
    stop();
    document.removeEventListener('visibilitychange', onVisibilityChange);
    if (target.value) unwatchVisibility(target.value);
  });
  return frameIndex;
}
