import { computed } from 'vue';
import type { Ref } from 'vue';

/** A dialog's `visible` model over the record it acts on: open while one is set, and closing it clears the record. */
export const openWhileSet = <T>(target: Ref<T | null>) =>
  computed({
    get: () => target.value !== null,
    set: (isOpen: boolean) => {
      if (!isOpen) target.value = null;
    },
  });
