import type { SourceFileKind } from '@/api/types/problem-data';

/**
 * Backend limits, checked before a request to save a round trip. The backend still decides, and its
 * reason shows when it refuses.
 */
const KIB = 1024;
const MIB = 1024 * KIB;

export const SOURCE_MAX_BYTES = MIB;
export const IMAGE_MAX_BYTES = 5 * MIB;
export const MAX_CASE_ARGS_BYTES = MIB;
export const IMAGE_ACCEPT = 'image/png,image/jpeg,image/gif,image/svg+xml';
/** A file input's `accept` for the extensions the backend lists (without the dot), e.g. `.zip,.docx`. */
export const acceptOfExtensions = (extensions: readonly string[]): string =>
  extensions.map((extension) => `.${extension}`).join(',');

export const FILE_NAME_MAX_LENGTH = 100;
export const GENERATOR_ARGS_MAX_LENGTH = 1000;
export const STATEMENT_NAME_MAX_LENGTH = 100;
export const MARKDOWN_MAX_LENGTH = 200_000;

/** Characters a statement may not contain. Mirrors backend `DISALLOWED_STATEMENT_CHARACTERS`. */
export const DISALLOWED_STATEMENT_CHARACTERS: readonly string[] = [
  '“',
  '”',
  '‘',
  '’',
  '−',
  'ﬀ',
  'ﬁ',
  'ﬂ',
  'ﬃ',
  'ﬄ',
];

/** The extensions the backend takes per uploaded source kind (`SOURCE_EXTENSIONS`); a generator is never uploaded. */
export const SOURCE_EXTENSIONS = {
  customChecker: ['cpp', 'pas', 'java'],
  customGrader: ['cpp'],
  customHeader: ['h'],
} as const satisfies Partial<Record<SourceFileKind, readonly string[]>>;
export type UploadableSource = keyof typeof SOURCE_EXTENSIONS;
