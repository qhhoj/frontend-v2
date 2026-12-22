import { inject, onBeforeUnmount, provide } from 'vue';
import type { InjectionKey } from 'vue';

type Commit = () => Promise<boolean>;
const CHIP_COMMITS: InjectionKey<Set<Commit>> = Symbol('chip-commits');

/**
 * Call once where a form's save lives, and await the result before the save reads the form. False
 * means a typed name could not be added, so stop.
 */
export function provideChipCommits(): Commit {
  const commits = new Set<Commit>();
  provide(CHIP_COMMITS, commits);
  return async () => (await Promise.all([...commits].map((commit) => commit()))).every(Boolean);
}

/** For a chip box: takes part in the save of the form above it, if there is one. */
export function registerChipBox(commit: Commit) {
  const commits = inject(CHIP_COMMITS, null);
  commits?.add(commit);
  onBeforeUnmount(() => commits?.delete(commit));
}
