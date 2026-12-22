import { nextTick, watch } from 'vue';

/**
 * Moves focus to `target` when `count` shrinks and nothing holds focus, so that focus does not fall
 * to `<body>`. `target` needs `tabindex="-1"`.
 */
export function useFocusFallback(
  count: () => number | undefined,
  target: () => HTMLElement | null | undefined,
): void {
  watch(count, async (now, before) => {
    if (now === undefined || before === undefined || now >= before) return;
    await nextTick();
    const held = document.activeElement;
    if (!held || held === document.body) target()?.focus();
  });
}
