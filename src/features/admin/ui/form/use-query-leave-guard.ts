import { ref, toValue } from 'vue';
import type { MaybeRefOrGetter } from 'vue';
import { onBeforeRouteUpdate, useRouter } from 'vue-router';
import type { RouteLocationNormalized } from 'vue-router';

/**
 * A leave guard for changes of the query, which `onBeforeRouteLeave` does not see. `leaves` says
 * whether a change unmounts the form, and a drawer also passes `close`.
 */
export function useQueryLeaveGuard(
  isDirty: MaybeRefOrGetter<boolean>,
  leaves: (to: RouteLocationNormalized, from: RouteLocationNormalized) => boolean,
  close?: () => void,
) {
  const router = useRouter();
  const isLeaveOpen = ref(false);
  let pending: RouteLocationNormalized | null = null;
  let isApproved = false;

  onBeforeRouteUpdate((to, from) => {
    if (isApproved || !toValue(isDirty) || !leaves(to, from)) return true;
    pending = to;
    isLeaveOpen.value = true;
    return false;
  });

  function requestClose() {
    if (!toValue(isDirty)) return close?.();
    pending = null;
    isLeaveOpen.value = true;
  }

  function leaveAnyway() {
    isLeaveOpen.value = false;
    const destination = pending;
    pending = null;
    isApproved = true;
    if (!destination) return close?.();
    void router.push(destination.fullPath).finally(() => (isApproved = false));
  }

  return { isLeaveOpen, requestClose, leaveAnyway };
}
