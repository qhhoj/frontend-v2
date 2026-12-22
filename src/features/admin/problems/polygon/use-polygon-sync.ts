import { computed, ref, watch } from 'vue';
import { useQueryClient } from '@tanstack/vue-query';
import { syncPolygonLink } from '@/api/polygon.api';
import type { Schemas } from '@/api/schemas';
import type { PolygonLinkState } from '@/api/types/polygon';
import { useViewerId } from '@/stores/use-viewer-id';
import { useAdminMutation } from '../../ui/use-admin-mutation';
import { isFinal } from '../import/import-job';
import { useImportJob } from '../import/use-import-job';
import { PUBLIC_PROBLEMS_KEY } from '../problem-editing.queries';
import { polygonLinkKey } from './polygon.queries';

/** The sync of a linked problem: starting one, and following it (or the one the server reports) until it ends. */
export function usePolygonSync(
  code: () => string,
  state: () => PolygonLinkState | null,
  onStarted: () => void,
) {
  const queryClient = useQueryClient();
  const viewer = useViewerId();
  /** The sync started here, else the one the server reports, until it ends (the link is read again then). */
  const startedJobId = ref<string | null>(null);
  const endedJobId = ref<string | null>(null);
  const runningJobId = computed(() => {
    const reported = state()?.runningJobId ?? null;
    return startedJobId.value ?? (reported !== endedJobId.value ? reported : null);
  });
  const { job, phase, stop, recheck } = useImportJob(runningJobId);
  const isRunning = computed(
    () => !!runningJobId.value && !stop.value && !(phase.value && isFinal(phase.value)),
  );
  /** What the sync that ended here did with the settings edited on QHHOJ; read before the job id is cleared. */
  const lastLocalEdits = ref<Schemas['LocalEditsResponse'] | null>(null);
  /** A finished sync changed the link's `lastSync*` and maybe every tab of the problem. */
  watch(phase, (now) => {
    if (!now || !isFinal(now)) return;
    lastLocalEdits.value = job.value?.result?.localEdits ?? null;
    endedJobId.value = runningJobId.value;
    startedJobId.value = null;
    void queryClient.invalidateQueries({ queryKey: ['admin'] });
    void queryClient.invalidateQueries({ queryKey: PUBLIC_PROBLEMS_KEY });
  });

  const sync = useAdminMutation({
    mutate: (overwrite: boolean) => syncPolygonLink(code(), overwrite),
    onDone: ({ jobId }) => {
      onStarted();
      lastLocalEdits.value = null;
      // One job id per problem and package: the same id as the one followed is polled again.
      if (jobId === runningJobId.value) recheck();
      startedJobId.value = jobId;
      // The cached link names the job too: the panel opened again from the cache goes on following it.
      queryClient.setQueryData(polygonLinkKey(code(), viewer.value), (link?: PolygonLinkState) =>
        link ? { ...link, runningJobId: jobId } : undefined,
      );
    },
  });
  return { sync, job, isRunning, lastLocalEdits };
}
