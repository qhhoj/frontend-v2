// The Vietnamese copy rules for src/i18n:
// - At the end of a word, write the tone mark of oa, oe and uy on the first vowel: hóa, khỏe, hủy.
//   Syllables after q, such as quý, are exempt.
// - Quote with “ ”, never with the ASCII double quote.

/** A word-final oa/oe/uy whose tone mark sits on the second vowel, not after q. Run it on NFC text. */
export const SECOND_VOWEL_MARK = /(?<!q)(?:o[áàảãạéèẻẽẹ]|u[ýỳỷỹỵ])(?!\p{L})/giu;

/** "oá" → "óa", "uỷ" → "ủy": the tone mark moves from the second vowel to the first. */
export function moveMarkToMainVowel(pair) {
  const [first, second, ...marks] = pair.normalize('NFD');
  return (first + marks.join('') + second).normalize('NFC');
}

/** What is wrong with one message, as short sentences; empty when it follows the convention. */
export function valueProblems(value) {
  const text = value.normalize('NFC');
  const marks = [...text.matchAll(SECOND_VOWEL_MARK)].map(
    ([pair]) => `tone mark on the second vowel: ${pair} (write ${moveMarkToMainVowel(pair)})`,
  );
  return text.includes('"') ? [...marks, 'ASCII double quote (write “ ”)'] : marks;
}

/** "path.to.key: problem" for every string in a parsed vi.json that breaks the convention. */
export function viCopyOffences(messages, path = []) {
  if (typeof messages === 'string') {
    return valueProblems(messages).map((problem) => `${path.join('.')}: ${problem}`);
  }
  if (messages === null || typeof messages !== 'object') return [];
  return Object.entries(messages).flatMap(([key, child]) => viCopyOffences(child, [...path, key]));
}
