import { computed, reactive, ref, shallowRef, watch } from 'vue';
import {
  removeExternalJudgeLink,
  saveExternalJudgeLink,
  verifyExternalJudgeProblem,
} from '@/api/external-judge.api';
import type { ExternalJudgeLinkBody, ExternalJudgeLinkState } from '@/api/types/external-judge';
import { useViewerId } from '@/stores/use-viewer-id';
import { countChanges } from '../../ui/form/dirty-form';
import { useAdminMutation } from '../../ui/use-admin-mutation';
import { PUBLIC_PROBLEMS_KEY, editableProblemKey } from '../problem-editing.queries';
import { externalJudgeLinkKey } from './external-judge.queries';
import {
  duplicateSiteLanguages,
  linkBodyOf,
  mappingFromLink,
  mappingFromVerified,
} from './language-mapping';
import type { LanguageMapping } from './language-mapping';

interface RemoteLanguage {
  remoteId: string;
  remoteName: string;
}

/** The body with its rows in one order: Verify may list the same languages in another. */
const comparable = (body: ExternalJudgeLinkBody) => ({
  ...body,
  languages: [...body.languages].sort((left, right) => left.remoteId.localeCompare(right.remoteId)),
});

/**
 * The tab's form: the stored link seeds it while nothing is edited; Verify refills the title and the remote languages;
 * Save and Remove write. `dirtyCount` compares what a save would send with what was stored or sent last.
 */
export function useExternalJudgeForm(
  code: () => string,
  stored: () => ExternalJudgeLinkState | undefined,
) {
  const viewer = useViewerId();
  const form = reactive({ isActive: true, oj: '', problemId: '', title: '' });
  const remoteLanguages = ref<RemoteLanguage[]>([]);
  const mapping = ref<LanguageMapping>({});

  const body = computed(() =>
    linkBodyOf({ ...form, remoteLanguages: remoteLanguages.value, mapping: mapping.value }),
  );
  const baseline = shallowRef(body.value);
  const dirtyCount = computed(() =>
    countChanges(comparable(body.value), comparable(baseline.value)),
  );

  let seededViewer = viewer.value;
  function seed(link: ExternalJudgeLinkState['link'] | undefined) {
    seededViewer = viewer.value;
    form.isActive = link?.isActive ?? true;
    form.oj = link?.oj ?? '';
    form.problemId = link?.problemId ?? '';
    form.title = link?.title ?? '';
    remoteLanguages.value = link?.languages ?? [];
    mapping.value = link ? mappingFromLink(link.languages) : {};
    baseline.value = body.value;
  }
  // A newer copy never replaces an edit, except when another account signed in: the edit was not theirs.
  watch(
    stored,
    (state) => {
      if (dirtyCount.value === 0 || seededViewer !== viewer.value) seed(state?.link);
    },
    { immediate: true },
  );

  const invalidates = () => [
    externalJudgeLinkKey(code(), viewer.value),
    editableProblemKey(code(), viewer.value),
    PUBLIC_PROBLEMS_KEY,
  ];
  const verify = useAdminMutation({
    mutate: () => verifyExternalJudgeProblem(code(), form.oj.trim(), form.problemId.trim()),
    onSuccess: (verified) => {
      form.title = verified.title;
      remoteLanguages.value = verified.languages;
      mapping.value = mappingFromVerified(verified.languages, mapping.value);
    },
  });
  const saveMutation = useAdminMutation({
    mutate: (sent: ExternalJudgeLinkBody) => saveExternalJudgeLink(code(), sent),
    invalidates,
    onSuccess: (_answer: unknown, sent: ExternalJudgeLinkBody) => (baseline.value = sent),
  });
  const remove = useAdminMutation({
    mutate: () => removeExternalJudgeLink(code()),
    invalidates,
    onSuccess: () => seed(null),
  });

  const duplicates = computed(() => duplicateSiteLanguages(mapping.value));
  const canVerify = computed(() => form.oj.trim() !== '' && form.problemId.trim() !== '');
  /** An active link without a mapped language is refused: there would be nothing to submit in. */
  const needsLanguage = computed(
    () => canVerify.value && form.isActive && body.value.languages.length === 0,
  );
  const canSave = computed(
    () => canVerify.value && duplicates.value.size === 0 && !needsLanguage.value,
  );
  async function save() {
    if (canSave.value) await saveMutation.run(body.value);
  }
  return {
    form,
    remoteLanguages,
    mapping,
    dirtyCount,
    duplicates,
    needsLanguage,
    canVerify,
    canSave,
    verify,
    save,
    saveMutation,
    remove,
  };
}
