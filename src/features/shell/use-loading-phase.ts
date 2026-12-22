import { onScopeDispose, ref, watch } from 'vue';

export const LOADING_TIMING = {
  showAfterMs: 600,
  settleMs: 100,
  fadeMs: 300,
} as const;
export type LoadingPhase = 'hidden' | 'walking' | 'fading';

/**
 * Shows after `showAfterMs` of waiting and fades once waiting has been over for `settleMs`, because
 * a navigation ends before its queries start.
 */
export function useLoadingPhase(waiting: () => boolean, timing = LOADING_TIMING) {
  const phase = ref<LoadingPhase>('hidden');
  let showTimer: ReturnType<typeof setTimeout> | undefined;
  let endTimer: ReturnType<typeof setTimeout> | undefined;
  let fadeTimer: ReturnType<typeof setTimeout> | undefined;

  const fade = () => {
    phase.value = 'fading';
    fadeTimer = setTimeout(() => (phase.value = 'hidden'), timing.fadeMs);
  };
  const walk = () => {
    if (phase.value === 'fading') {
      clearTimeout(fadeTimer);
      phase.value = 'walking';
      return;
    }
    if (phase.value !== 'hidden') return;
    showTimer ??= setTimeout(() => {
      showTimer = undefined;
      // A wait that ended in the last settleMs is already over: showing now would flash Bits for a fast load.
      if (waiting()) phase.value = 'walking';
    }, timing.showAfterMs);
  };

  watch(
    waiting,
    (isWaiting) => {
      clearTimeout(endTimer);
      if (isWaiting) return walk();
      endTimer = setTimeout(() => {
        clearTimeout(showTimer);
        showTimer = undefined;
        if (phase.value === 'walking') fade();
      }, timing.settleMs);
    },
    { immediate: true, flush: 'sync' },
  );
  onScopeDispose(() => [showTimer, endTimer, fadeTimer].forEach((timer) => clearTimeout(timer)));
  return { phase };
}
