import type { TagColor } from '@/api/types/tag-color';

const TAG_TONES: readonly TagColor[] = [
  'tag-1',
  'tag-2',
  'tag-3',
  'tag-4',
  'tag-5',
  'tag-6',
  'tag-7',
  'tag-8',
];

/** Same name, same colour: case, accents' composition and surrounding or repeated spaces do not change it. */
const normalised = (name: string): string =>
  name.normalize('NFC').trim().replace(/\s+/g, ' ').toLocaleLowerCase('en');

/**
 * A stable tag colour for a kind with no order, from a hash of its name. Pass the canonical name,
 * not a translation.
 */
export function tagToneOf(name: string): TagColor {
  let hash = 0x811c9dc5;
  for (const char of normalised(name)) {
    hash ^= char.codePointAt(0)!;
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return TAG_TONES[hash % TAG_TONES.length]!;
}
