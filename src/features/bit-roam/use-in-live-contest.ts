import { computed } from 'vue';
import { useCurrentContest } from '@/features/contests/bar/use-current-contest';

/**
 * True while a contest runs for the viewer, also virtual or spectating, and while that is still
 * unknown.
 * It asks the server only when `isAsked` holds, so viewers without roaming Bits cost nothing.
 */
export function useInLiveContest(isAsked: () => boolean) {
  const { current, isPending } = useCurrentContest(isAsked);
  return computed(() => isPending.value || current.value !== null);
}
