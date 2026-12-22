import { useMutation, useQueryClient } from '@tanstack/vue-query';
import { ref, toValue } from 'vue';
import type { MaybeRefOrGetter } from 'vue';
import { joinOrganization, leaveOrganization, requestToJoin } from '@/api/organizations.api';
import { PROFILE_KEY } from '@/features/account/profile.queries';
import type { MembershipAction } from './membership-errors';

interface MembershipCommand {
  kind: MembershipAction;
  reason?: string;
}

/**
 * Refreshes the organization and the viewer's data, then calls `onDone`, even when the caller has
 * left the page meanwhile.
 */
export function useMembership(
  slug: MaybeRefOrGetter<string>,
  onDone?: (kind: MembershipAction) => void,
) {
  const client = useQueryClient();
  const action = ref<MembershipAction | null>(null);
  const refresh = () =>
    Promise.all([
      client.invalidateQueries({ queryKey: ['organizations'] }),
      client.invalidateQueries({ queryKey: ['users', 'page'] }),
      client.invalidateQueries({ queryKey: PROFILE_KEY }),
    ]);
  const runCommand = ({ kind, reason }: MembershipCommand) => {
    action.value = kind;
    if (kind === 'join') return joinOrganization(toValue(slug));
    if (kind === 'leave') return leaveOrganization(toValue(slug));
    return requestToJoin(toValue(slug), reason!.trim()).then(() => undefined);
  };
  const mutation = useMutation({
    mutationFn: runCommand,
    onSuccess: async (_data, { kind }) => {
      await refresh();
      onDone?.(kind);
    },
  });
  return {
    join: () => mutation.mutate({ kind: 'join' }),
    leave: () => mutation.mutate({ kind: 'leave' }),
    request: (reason: string) => mutation.mutate({ kind: 'request', reason }),
    /** Forget the last failure, e.g. when its dialog opens again. */
    reset: () => mutation.reset(),
    isPending: mutation.isPending,
    error: mutation.error,
    action,
  };
}
