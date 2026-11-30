/**
 * The problem page's frame. Plain: `SplitLayout` (statement left, rail right from `lg`). Inside a contest the contest's own
 * rail sits left of both, so the two columns wait for `xl`; `contest.grid` is `SplitLayout`'s grid with that breakpoint.
 * Below the split the rail stacks under the statement and its comments, and submitting goes through the bottom sheet's
 * bar, not the rail's card (`stacked`). Class names are written out whole so Tailwind finds them.
 */
export const PROBLEM_LAYOUT = {
  plain: {
    /** Where the rail stacks under the statement (below `lg`). */
    stacked: '(max-width: 1023.98px)',
    grid: 'grid gap-6 lg:grid-cols-[minmax(0,1fr)_var(--qh-sidebar-width)] lg:items-start',
  },
  contest: {
    stacked: '(max-width: 1279.98px)',
    grid: 'grid gap-6 xl:grid-cols-[minmax(0,1fr)_var(--qh-sidebar-width)] xl:items-start',
  },
} as const;

/** The id of a tab's panel (the tab's own id is this plus `-tab`). */
export function problemPanelId(tabId: string) {
  return `problem-panel-${tabId}`;
}
