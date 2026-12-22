import { inject, onBeforeUnmount, provide } from 'vue';
import type { InjectionKey } from 'vue';

type Commit = () => Promise<boolean>;
const CHIP_COMMITS: InjectionKey<Set<Commit>> = Symbol('chip-commits');

/**
 * Call once in the component that owns a form's save, and await the result before the save reads its form: it adds the
 * names typed in the chip boxes below. False means one could not be added, so the save must stop.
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
