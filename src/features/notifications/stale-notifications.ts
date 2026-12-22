import { defineStore } from 'pinia';
import { ref } from 'vue';

/**
 * Notifications whose target answered 403 or 404 in this tab, per viewer. The list shows them as
 * old.
 */
export const useStaleNotificationsStore = defineStore('staleNotifications', () => {
  const idsByViewer = ref<Record<string, string[]>>({});
  const isStale = (viewer: string, id: string) => idsByViewer.value[viewer]?.includes(id) ?? false;
  function markStale(viewer: string, id: string) {
    if (isStale(viewer, id)) return;
    idsByViewer.value[viewer] = [...(idsByViewer.value[viewer] ?? []), id];
  }
  return { idsByViewer, isStale, markStale };
});
