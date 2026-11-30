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
 * The stable tag tone of a kind with no order (a problem type, an organisation, a contest format, a language family):
 * its name hashed (FNV-1a) onto `tag-1`..`tag-8`, so "Quy hoạch động" wears one colour on every page. Pass the canonical
 * name, not a translated label. The result is a `Chip` tone; `TAG_TEXT_CLASSES` holds the matching literal text class.
 */
export function tagToneOf(name: string): TagColor {
  let hash = 0x811c9dc5;
  for (const char of normalised(name)) {
    hash ^= char.codePointAt(0)!;
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return TAG_TONES[hash % TAG_TONES.length]!;
}

/** Literal classes (Tailwind reads only whole class names): the ink of each tag tone, for a dot or an icon. */
export const TAG_TEXT_CLASSES: Record<TagColor, string> = {
  'tag-1': 'text-tag-1',
  'tag-2': 'text-tag-2',
  'tag-3': 'text-tag-3',
  'tag-4': 'text-tag-4',
  'tag-5': 'text-tag-5',
  'tag-6': 'text-tag-6',
  'tag-7': 'text-tag-7',
  'tag-8': 'text-tag-8',
};
