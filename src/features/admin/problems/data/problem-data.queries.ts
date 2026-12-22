import { useQuery, useQueryClient } from '@tanstack/vue-query';
import { computed, toValue } from 'vue';
import type { MaybeRefOrGetter } from 'vue';
import { fetchInitYaml, fetchProblemData } from '@/api/problem-data.api';
import type { ProblemData } from '@/api/types/problem-data';
import { useViewerId } from '@/stores/use-viewer-id';

export const problemDataKey = (code: string, viewer: string) =>
  ['admin', 'problem-data', code, viewer] as const;

export function useProblemDataQuery(
  code: MaybeRefOrGetter<string>,
  enabled: MaybeRefOrGetter<boolean> = true,
) {
  const viewer = useViewerId();
  return useQuery({
    queryKey: computed(() => problemDataKey(toValue(code), viewer.value)),
    queryFn: () => fetchProblemData(toValue(code)),
    enabled: computed(() => toValue(enabled)),
    refetchInterval: (query) => (isChecking(query.state.data) ? CHECK_POLL_MS : false),
  });
}

/** While a judge compiles an upload, the configuration is read again this often (the form keeps its edits). */
const CHECK_POLL_MS = 3000;
const isChecking = (data: ProblemData | undefined) =>
  Object.values(data?.sourceChecks ?? {}).some((check) => check?.status === 'pending');

/** init.yml is fetched only while its dialog is open, and again on each opening: any save or upload rewrites it. */
export function useInitYamlQuery(
  code: MaybeRefOrGetter<string>,
  isOpen: MaybeRefOrGetter<boolean>,
) {
  return useQuery({
    queryKey: computed(() => ['admin', 'problem-init', toValue(code)]),
    queryFn: () => fetchInitYaml(toValue(code)),
    staleTime: 0,
    refetchOnWindowFocus: false,
    enabled: computed(() => toValue(isOpen)),
  });
}

/** A write's answer is the new configuration: it replaces the cached one for this viewer. */
export function useKeepDataAnswer(code: () => string) {
  const queryClient = useQueryClient();
  const viewer = useViewerId();
  return (saved: ProblemData) => {
    queryClient.setQueryData(problemDataKey(code(), viewer.value), saved);
  };
}
