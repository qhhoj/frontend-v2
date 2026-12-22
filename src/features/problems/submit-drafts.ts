import { readStorage, removeStorage, writeStorage } from '@/lib/storage';

const PREFIX = 'qhhoj.submit.draft.';

/** Code typed but not submitted, kept in this browser per account, problem and language. */
export const submitDraftsOf = (viewerId: string, problemCode: string) => {
  const keyOf = (languageId: string) => `${PREFIX}${viewerId}.${problemCode}.${languageId}`;
  return {
    read: (languageId: string) => readStorage(keyOf(languageId)),
    write: (languageId: string, source: string) => writeStorage(keyOf(languageId), source),
    remove: (languageId: string) => removeStorage(keyOf(languageId)),
  };
};

/** Removes the kept code of every account but `keptViewerIds`: school computers are shared. */
export function forgetSubmitDrafts(keptViewerIds: readonly (string | null)[] = []) {
  const isKept = (key: string) =>
    keptViewerIds.some((id) => id && key.startsWith(`${PREFIX}${id}.`));
  try {
    Object.keys(localStorage)
      .filter((key) => key.startsWith(PREFIX) && !isKept(key))
      .forEach((key) => removeStorage(key));
  } catch {
    // Unavailable storage: nothing was kept.
  }
}
