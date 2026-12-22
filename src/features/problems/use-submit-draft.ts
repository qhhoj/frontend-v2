import { watch } from 'vue';
import type { Ref } from 'vue';
import type { Language } from '@/api/types/problems';
import { ANONYMOUS_VIEWER, useViewerId } from '@/stores/use-viewer-id';
import { submitDraftsOf } from './submit-drafts';

interface SubmitDraftInput {
  problemCode: string;
  language: Ref<Language | null>;
  source: Ref<string>;
  /** The editor holds the viewer's own code, not a template. */
  hasViewerCode: Ref<boolean>;
}

/**
 * Keeps the typed code in this browser until it is submitted. One text is stored under one language only, so a
 * submitted text leaves no copy behind. The viewer is read once: the page mounts a new form for another account.
 */
export function useSubmitDraft({ problemCode, language, source, hasViewerCode }: SubmitDraftInput) {
  const viewerId = useViewerId().value;
  const drafts = submitDraftsOf(viewerId, problemCode);
  /** The language the editor's text is stored under; null while it is not stored. */
  let storedUnder: string | null = null;
  /** The text the server already has: not a draft. */
  let submittedSource: string | null = null;

  function save() {
    if (viewerId === ANONYMOUS_VIEWER) return;
    const isDraft = hasViewerCode.value && source.value !== submittedSource;
    // A file-only language leaves the editor's text under the language it was typed in.
    const target = language.value?.fileOnly ? storedUnder : (language.value?.id ?? null);
    if (storedUnder !== null && (!isDraft || storedUnder !== target)) drafts.remove(storedUnder);
    storedUnder = isDraft ? target : null;
    if (storedUnder !== null) drafts.write(storedUnder, source.value);
  }
  // Sync: the text must be stored before a reload or a language switch in the same tick.
  watch(source, save, { flush: 'sync' });

  function show(languageId: string): boolean {
    const draft = drafts.read(languageId);
    if (draft === null) return false;
    storedUnder = languageId;
    source.value = draft;
    return true;
  }

  /** Shows the stored code, in the selected language if it has some. Returns its language, or null. */
  function restore(languages: readonly Language[]): string | null {
    const candidates = [language.value, ...languages].filter((item) => item && !item.fileOnly);
    return candidates.find((item) => show(item!.id))?.id ?? null;
  }

  /** After the viewer picked a language: its own stored code, else the current text moves along. */
  function followLanguage() {
    if (!language.value || language.value.fileOnly) return;
    if (!show(language.value.id)) save();
  }

  /** The editor is about to show a text the server has; the stored code stays until the viewer edits. */
  function replaceWithSubmitted(text: string) {
    storedUnder = null;
    submittedSource = text;
  }

  /** `text` reached the server in `languageId`; anything typed since stays stored. */
  function markSubmitted(languageId: string, text: string) {
    submittedSource = text;
    for (const id of [languageId, storedUnder])
      if (id !== null && drafts.read(id) === text) drafts.remove(id);
    if (source.value === text) storedUnder = null;
  }

  return { restore, followLanguage, replaceWithSubmitted, markSubmitted };
}
