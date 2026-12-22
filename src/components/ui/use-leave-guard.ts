import { onBeforeUnmount, onMounted, ref, toValue } from 'vue';
import type { MaybeRefOrGetter } from 'vue';
import { onBeforeRouteLeave, onBeforeRouteUpdate, useRouter } from 'vue-router';
import type { RouteLocationNormalized } from 'vue-router';

/**
 * The path the viewer agreed to leave for. All guards of a route share it, so one answer covers
 * every dirty form.
 */
let approvedPath: string | null = null;

const isSameParams = (to: RouteLocationNormalized, from: RouteLocationNormalized) =>
  JSON.stringify(to.params) === JSON.stringify(from.params);

/**
 * Asks before a route change or tab close loses unsaved changes.
 * The caller shows the in-app question; a reload or close gets the browser's prompt.
 */
export function useLeaveGuard(isDirty: MaybeRefOrGetter<boolean>) {
  const router = useRouter();
  const isLeaveOpen = ref(false);
  let pendingLeave: RouteLocationNormalized | null = null;

  const keepUnsaved = (event: BeforeUnloadEvent) => {
    if (toValue(isDirty)) event.preventDefault();
  };
  onMounted(() => window.addEventListener('beforeunload', keepUnsaved));
  onBeforeUnmount(() => window.removeEventListener('beforeunload', keepUnsaved));

  function askBeforeLeaving(to: RouteLocationNormalized) {
    if (approvedPath === to.fullPath) return true;
    if (!toValue(isDirty)) return true;
    pendingLeave = to;
    isLeaveOpen.value = true;
    return false;
  }

  onBeforeRouteLeave(askBeforeLeaving);
  // The same component shown for another entity (`:code`, `:key`) is an update, not a leave; a
  // query-only change is not.
  onBeforeRouteUpdate((to, from) => (isSameParams(to, from) ? true : askBeforeLeaving(to)));

  function leaveAnyway() {
    isLeaveOpen.value = false;
    const destination = pendingLeave;
    pendingLeave = null;
    if (!destination) return;
    approvedPath = destination.fullPath;
    void router.push(destination.fullPath).finally(() => (approvedPath = null));
  }

  function stay() {
    isLeaveOpen.value = false;
    pendingLeave = null;
  }

  return { isLeaveOpen, leaveAnyway, stay };
}
