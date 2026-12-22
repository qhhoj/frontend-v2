import type { Language } from '@/api/types/problems';

/**
 * `''` means no school and `undefined` means the languages are not loaded yet. The backend rejects
 * both, so only real ids are sent.
 */
export interface SignupChoiceIds {
  organizationId?: string;
  languageId?: string;
}

export const DEFAULT_LANGUAGE_KEY = 'CPP17';

/** The id a new account starts with, or `''` (none is sent) when the list has no default language. */
export const defaultLanguageId = (languages: Language[]): string =>
  languages.find((language) => language.key === DEFAULT_LANGUAGE_KEY)?.id ?? '';

/** Only the ids that were chosen; the backend never sees an empty one. */
export const chosenIds = ({ organizationId, languageId }: SignupChoiceIds) => {
  const ids: Partial<SignupChoiceIds> = {};
  if (organizationId) ids.organizationId = organizationId;
  if (languageId) ids.languageId = languageId;
  return ids;
};
