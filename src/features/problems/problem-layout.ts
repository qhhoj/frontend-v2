/**
 * The problem page's frame. Inside a contest the split waits for `xl`, because the contest rail
 * needs room.
 * Class names are written out whole so that Tailwind finds them.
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
