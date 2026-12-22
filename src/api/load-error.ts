import type { Ref } from 'vue';

interface ReadState {
  data: Readonly<Ref<unknown>>;
  error: Readonly<Ref<unknown>>;
}

/** The first error of a read that has nothing to show. A failed refresh keeps its data, so it does not count. */
export const loadErrorOf = (...reads: readonly ReadState[]): unknown =>
  reads.find((read) => read.error.value && read.data.value === undefined)?.error.value ?? null;
