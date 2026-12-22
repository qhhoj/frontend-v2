/**
 * Applies the form's added and removed ids to the list read just before a save, so a change made
 * elsewhere stays.
 */
export function applyListEdit(loaded: string[], edited: string[], stored: string[]): string[] {
  const kept = edited.filter((id) => !loaded.includes(id) || stored.includes(id));
  const addedElsewhere = stored.filter((id) => !loaded.includes(id) && !edited.includes(id));
  return [...kept, ...addedElsewhere];
}
