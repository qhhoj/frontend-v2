import { defineStore } from 'pinia';
import { computed, reactive } from 'vue';

/**
 * Which parts wait for their first data. Once a page has painted, later waits are not counted, so
 * that the mascots never cover content.
 * Each navigation starts a new page.
 */
export const useLoadingStore = defineStore('loading', () => {
  const sources = reactive(new Set<symbol>());
  let isPainted = false;
  const isWaiting = computed(() => sources.size > 0);

  const begin = (source: symbol) => void (isPainted || sources.add(source));
  /** The source stops waiting without showing anything (its component went, its navigation ended). */
  const end = (source: symbol) => void sources.delete(source);
  /** The source's content (or its error) is on screen: if it was counted, the page has painted. */
  const paint = (source: symbol) => {
    if (sources.delete(source)) isPainted = true;
  };
  /** A navigation is a waiting source of its own, and nothing of the page it opens has painted yet. */
  const beginPage = (source: symbol) => {
    isPainted = false;
    begin(source);
  };
  return { isWaiting, begin, end, paint, beginPage };
});
