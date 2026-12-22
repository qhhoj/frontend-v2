import { computed, ref, watch } from 'vue';
import type { Ref } from 'vue';
import type { ContestDetail } from '@/api/types/contests';
import type { ProblemDetail } from '@/api/types/problems';
import { translate } from '@/i18n';
import { MAX_SOURCE_LENGTH, codePointCount } from '@/lib/source';
import { useSubmitMessage } from './submit-message';
import { useResubmitPrefill } from './use-resubmit-prefill';
import type { ResubmitPrefill } from './use-resubmit-prefill';
import { useScoreScale } from './use-contest-problem';
import { useSourceTemplate } from './use-source-template';
import { useSubmitDraft } from './use-submit-draft';
import { useSubmitFile } from './use-submit-file';
import { useSubmitLanguage } from './use-submit-language';
import { useSubmitRequest } from './use-submit-request';
import { useSubmitResult } from './use-submit-result';

/**
 * State of the submit form, shared by the desktop dock and the phone sheet. Each concern lives in its own
 * composable (language, template, draft, file, request, resubmit); this one only wires them together and gates submit.
 * `contest` is the viewer's contest holding the problem: the result strip then scores on the contest's points.
 */
export function useSubmitForm(
  problem: Ref<ProblemDetail>,
  resubmitId: Ref<string | null>,
  contest: () => ContestDetail | null | undefined = () => null,
) {
  const source = ref('');
  const { errorText, report } = useSubmitMessage();
  const switchLanguage = () => {
    clearFile(); // a file belongs to the language it was checked against (extension, size cap)
    report(null);
  };
  const languageState = useSubmitLanguage(problem, switchLanguage);
  const { languageId, language, fileMode, uploadsOff, isPicked } = languageState;
  const { templateRestored, hasViewerCode } = useSourceTemplate(language, source, isPicked);
  const draft = useSubmitDraft({
    problemCode: problem.value.code,
    language,
    source,
    hasViewerCode,
  });
  const { chosenFile, chooseFile, clearFile, loadFile } = useSubmitFile(language, source, report);

  const length = computed(() => codePointCount(source.value));
  const tooLong = computed(() => length.value > MAX_SOURCE_LENGTH);
  /** `null` means the contest sets no cap. */
  const attemptsLeft = computed(() => problem.value.contest?.attemptsLeft ?? null);
  const hasInput = computed(() =>
    fileMode.value ? chosenFile.value !== null : length.value > 0 && !tooLong.value,
  );
  const isReady = computed(
    () =>
      languageId.value !== null && !uploadsOff.value && attemptsLeft.value !== 0 && hasInput.value,
  );
  const { submitting, lastSubmissionId, submitNow } = useSubmitRequest({
    problemCode: computed(() => problem.value.code),
    languageId,
    fileMode,
    source,
    chosenFile,
    isReady,
    isContest: computed(
      () => problem.value.contest !== null && problem.value.contest !== undefined,
    ),
    report,
    onSent: draft.markSubmitted,
  });
  const result = useSubmitResult(
    lastSubmissionId,
    useScoreScale(() => problem.value, contest),
  );
  const canSubmit = computed(() => isReady.value && !submitting.value);
  /**
   * Why the submit button is off, for the states that print nothing else: no language, nothing typed, no file picked. A file-only
   * language without uploads, no attempts left and an over-long source each have their own visible line already.
   */
  const blockedReason = computed(() => {
    if (submitting.value) return null;
    if (languageId.value === null) return translate('submit.blocked.noLanguage');
    if (uploadsOff.value || attemptsLeft.value === 0 || tooLong.value) return null;
    if (hasInput.value) return null;
    return translate(fileMode.value ? 'submit.blocked.noFile' : 'submit.blocked.noSource');
  });

  // The viewer's code decides the language: once they have typed, a profile arriving late must not relabel it.
  watch(hasViewerCode, (hasCode) => hasCode && languageState.keepLanguage());

  const draftLanguageId = draft.restore(problem.value.allowedLanguages);
  if (draftLanguageId) languageState.setLanguage(draftLanguageId, false);
  function setLanguage(id: string) {
    languageState.setLanguage(id);
    draft.followLanguage();
  }

  // The template watcher runs after this tick and sees the prefilled source as the viewer's own code, so it
  // never replaces it, whichever line comes first.
  function prefill(earlier: ResubmitPrefill) {
    draft.replaceWithSubmitted(earlier.source);
    source.value = earlier.source;
    if (earlier.languageId) languageState.setLanguage(earlier.languageId, false);
  }
  const { resubmitUnavailable } = useResubmitPrefill(
    resubmitId,
    { source, hasViewerCode },
    prefill,
  );
  watch(source, () => (resubmitUnavailable.value = false));

  return {
    ...languageState,
    setLanguage,
    source,
    chosenFile,
    templateRestored,
    chooseFile,
    clearFile,
    loadFile,
    canSubmit,
    blockedReason,
    length,
    tooLong,
    attemptsLeft,
    submitting,
    lastSubmissionId,
    result,
    errorText,
    resubmitUnavailable,
    submitNow,
  };
}
