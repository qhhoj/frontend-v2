import { onScopeDispose, watch } from 'vue';
import { useLoadingStore } from './loading.store';

/** Pass `isPending`, never `isFetching`: the end of a wait marks the page as painted. */
export function useWaitingWhile(isWaiting: () => boolean) {
  const loading = useLoadingStore();
  const source = Symbol('waiting');
  watch(isWaiting, (waiting) => (waiting ? loading.begin(source) : loading.paint(source)), {
    immediate: true,
    flush: 'sync',
  });
  onScopeDispose(() => loading.end(source));
}
