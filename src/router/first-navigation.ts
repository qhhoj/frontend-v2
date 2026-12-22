import { computed } from 'vue';
import { useRoute } from 'vue-router';

/**
 * True until the first navigation lands, which waits for the session. The shell then draws a frame
 * that does not guess who is signed in.
 */
export function useIsFirstNavigationPending() {
  const route = useRoute();
  return computed(() => route.matched.length === 0);
}
