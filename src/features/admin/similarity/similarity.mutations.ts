import { useQueryClient } from '@tanstack/vue-query';
import { toValue, watch } from 'vue';
import type { MaybeRefOrGetter } from 'vue';
import { startSimilarityRun } from '@/api/similarity.api';
import type { SimilarityScope } from '@/api/types/similarity';
import { isConflict } from '../ui/admin-errors';
import { useAdminMutation } from '../ui/use-admin-mutation';
import { similarityRunsKey } from './similarity.queries';

/**
 * A 409 also refreshes the list, because the run that blocks the start may be missing from the
 * cache. A change of scope drops the last outcome.
 */
export const useStartSimilarityRun = (scope: MaybeRefOrGetter<SimilarityScope | null>) => {
  const queryClient = useQueryClient();
  const start = useAdminMutation({
    mutate: (target: SimilarityScope) => startSimilarityRun(target),
    invalidates: (target) => [similarityRunsKey(target)],
  });
  /** Nothing is sent while the URL names no scope. */
  const startRun = async () => {
    const target = toValue(scope);
    if (!target) return undefined;
    const result = await start.run(target);
    if (isConflict(start.failure.value)) {
      await queryClient.invalidateQueries({ queryKey: similarityRunsKey(target) });
    }
    return result;
  };
  watch(
    () => JSON.stringify(toValue(scope)),
    () => start.reset(),
  );
  return { ...start, startRun };
};
