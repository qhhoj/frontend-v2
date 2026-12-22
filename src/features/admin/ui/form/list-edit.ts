/**
 * An edited id list for a write that replaces the whole stored list: what the form added and removed, applied to `stored`,
 * the list read just before the save, so a change made elsewhere since the form loaded stays.
 */
export function applyListEdit(loaded: string[], edited: string[], stored: string[]): string[] {
  const kept = edited.filter((id) => !loaded.includes(id) || stored.includes(id));
  const addedElsewhere = stored.filter((id) => !loaded.includes(id) && !edited.includes(id));
  return [...kept, ...addedElsewhere];
}
