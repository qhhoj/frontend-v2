/**
 * Null means an empty box, which unsets the value. Unreadable text gives NaN, which the form check
 * refuses, so it is never saved as cleared.
 */
export function numberBoxValue(event: Event): number | null {
  const box = event.target as HTMLInputElement;
  if (box.validity.badInput) return Number.NaN;
  return box.value.trim() === '' ? null : Number(box.value);
}

/**
 * What a required number box holds: NaN when empty or unreadable (the form check refuses it,
 * nothing is sent), else the number.
 */
export const requiredNumberValue = (event: Event): number => numberBoxValue(event) ?? Number.NaN;
