import { computed, useAttrs } from 'vue';

/**
 * For a part with a frame around an input: `class` and `style` go to the frame, and every other
 * attribute goes to the input.
 */
export function useSplitAttrs() {
  const attrs = useAttrs();
  const frame = computed(() => ({ class: attrs.class, style: attrs.style }));
  const input = computed(() => {
    const rest = { ...attrs };
    delete rest.class;
    delete rest.style;
    return rest;
  });
  return { frame, input };
}
