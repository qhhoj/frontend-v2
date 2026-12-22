/**
 * Focuses the name cell of a row and scrolls it into view. False when the row is not rendered, for
 * example on another page.
 */
export function focusTableRow(root: HTMLElement | null, rowId: string, smooth: boolean): boolean {
  const rows = [...(root?.querySelectorAll<HTMLElement>('tr[data-row-id]') ?? [])];
  const header = rows.find((row) => row.dataset.rowId === rowId)?.querySelector('th');
  if (!header) return false;
  header.focus();
  header.scrollIntoView?.({ block: 'center', behavior: smooth ? 'smooth' : 'auto' });
  return true;
}
