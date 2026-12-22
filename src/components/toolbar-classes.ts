/**
 * One look for every filter control. The focus ring follows the focused child, so a wrapper around
 * an input or select shows it too.
 */
export const toolbarControlClass = (active: boolean) =>
  `inline-flex h-(--qh-control) items-center gap-1.5 rounded-row border px-3.5 text-sm has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring ${
    active
      ? 'border-primary bg-primary-soft font-medium text-primary-soft-foreground'
      : 'border-border-strong bg-card text-foreground hover:bg-accent'
  }`;
