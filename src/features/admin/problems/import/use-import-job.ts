import { computed, onBeforeUnmount, ref, watch } from 'vue';
import type { Ref } from 'vue';
import type { ImportJob } from '@/api/types/problem-imports';
import { phaseOf } from './import-job';
import type { PollStop } from './import-job';
import { ImportPoller } from './import-poller';

/**
 * A 404, 401, 403 or unknown state stops the polling at once. Other errors are retried with
 * backoff, then it gives up until `recheck`.
 */
export function useImportJob(jobId: Ref<string | null>) {
  const job = ref<ImportJob | null>(null);
  const failure = ref<unknown>(null);
  const stop = ref<PollStop | null>(null);
  const phase = computed(() => (job.value ? phaseOf(job.value.state) : null));
  const poller = new ImportPoller({ job, failure, stop });

  watch(jobId, (id) => poller.start(id), { immediate: true });
  onBeforeUnmount(() => poller.dispose());
  /** Polls again after it stopped; the last job seen stays shown meanwhile. */
  const recheck = () => poller.resume(jobId.value);
  return { job, phase, failure, stop, recheck };
}
