import { computed, reactive, ref, watch } from 'vue';
import type { Ref } from 'vue';
import { useQueryClient } from '@tanstack/vue-query';
import { createFlatpage, deleteFlatpage, updateFlatpage } from '@/api/flatpages-admin.api';
import type { FlatpageAdmin, FlatpageBody } from '@/api/types/flatpages-admin';
import { translate } from '@/i18n';
import { useViewerId } from '@/stores/use-viewer-id';
import { useAdminMutation } from '../ui/use-admin-mutation';
import type { AdminQueryKey } from '../ui/use-admin-mutation';
import type { FieldErrors } from '../ui/admin-errors';
import {
  canonicalUrl,
  changedFlatpageFields,
  checkFlatpageForm,
  serverUrlError,
} from './flatpage-form';
import { flatpageKey, PUBLIC_FLATPAGES_KEY, useFlatpageQuery } from './flatpages.queries';

const BLANK_FORM: FlatpageBody = {
  url: '',
  title: '',
  content: '',
  registrationRequired: false,
};
const bodyOf = (page: FlatpageAdmin): FlatpageBody => ({
  url: page.url,
  title: page.title,
  content: page.content,
  registrationRequired: page.registrationRequired,
});

interface SaveRequest {
  /** Null creates a page. */
  id: string | null;
  patch: Partial<FlatpageBody>;
  /** The form as it was sent: what has been typed since is not saved yet. */
  sent: FlatpageBody;
}

/**
 * The form of the page on screen and the `baseline` it was filled from. Changes are counted and sent against the baseline,
 * so a copy that arrives while something is typed never sends the other fields' old text back; a clean form follows it.
 */
function useFollowingForm(pageId: () => string | null, page: Ref<FlatpageAdmin | null>) {
  const form = reactive<FlatpageBody>({ ...BLANK_FORM });
  const baseline = ref<FlatpageBody>({ ...BLANK_FORM });
  /** The page the form holds. A page just created is held here before the route moves from "new" to its id. */
  const heldId = ref<string | null>(null);
  const changes = computed(() => changedFlatpageFields(baseline.value, form));
  const isClean = () => Object.keys(changes.value).length === 0;

  function fillForm(body: FlatpageBody, id: string | null) {
    heldId.value = id;
    baseline.value = { ...body };
    Object.assign(form, body);
  }

  /** A saved page is the new baseline; a field typed in while the save ran keeps its text. */
  function adoptSaved(stored: FlatpageAdmin, sent: FlatpageBody) {
    const next = bodyOf(stored);
    const typedSince = Object.fromEntries(
      Object.entries(form).filter(([key, value]) => value !== sent[key as keyof FlatpageBody]),
    );
    fillForm(next, stored.id);
    Object.assign(form, typedSince);
  }

  watch(
    [pageId, page],
    ([id, loaded]) => {
      const isLoaded = id !== null && loaded?.id === id;
      if (isLoaded && (heldId.value !== id || isClean())) return fillForm(bodyOf(loaded), id);
      if (id === null || heldId.value !== id) fillForm(BLANK_FORM, null);
    },
    { immediate: true },
  );

  return { form, baseline, heldId, changes, fillForm, adoptSaved };
}

interface WriteOptions {
  pageId: () => string | null;
  state: ReturnType<typeof useFollowingForm>;
  onCreated: (id: string) => void;
}

/** A save changes the admin list and the public pages, and an edit also changes the page's history. */
function keysToRefreshAfterSave(id: string | null): AdminQueryKey[] {
  const keys: AdminQueryKey[] = [['admin', 'flatpages'], PUBLIC_FLATPAGES_KEY];
  return id === null ? keys : [...keys, ['admin', 'flatpage-revisions', id]];
}

/** The save: a new page is created, a saved one gets only its changed fields; the URL is sent canonical. */
function useFlatpageSave({ pageId, state, onCreated }: WriteOptions) {
  const { form, heldId, changes, adoptSaved } = state;
  const queryClient = useQueryClient();
  const viewer = useViewerId();
  const clientErrors = ref<FieldErrors>({});
  /** When the page on screen was last saved; kept when a new page opens at its id after its create. */
  const savedAt = ref<Date | null>(null);
  /** False when the user opened another page while the save ran: its answer must not touch that page's form. */
  const isStillShown = (id: string | null) => heldId.value === id && (pageId() ?? id) === id;

  const writer = useAdminMutation<SaveRequest, FlatpageAdmin>({
    mutate: ({ id, patch, sent }) =>
      id === null
        ? createFlatpage({ ...sent, url: canonicalUrl(sent.url) ?? sent.url })
        : updateFlatpage(id, patch),
    invalidates: ({ id }) => keysToRefreshAfterSave(id),
    successText: () => translate('admin.pages.saved'),
    onSuccess: (page, { id, sent }) => {
      if (isStillShown(id)) {
        adoptSaved(page, sent);
        savedAt.value = new Date();
      }
      queryClient.setQueryData(flatpageKey(page.id, viewer.value), page);
    },
    onDone: (page, { id }) => {
      if (id === null && pageId() === null && heldId.value === page.id) onCreated(page.id);
    },
  });

  function save() {
    // A page still loading has no form yet: a save now would create a second page.
    if (pageId() !== null && heldId.value !== pageId()) return;
    writer.reset();
    clientErrors.value = checkFlatpageForm(form);
    if (Object.keys(clientErrors.value).length > 0) return;
    const id = heldId.value;
    const patch = changes.value;
    if (id === null || Object.keys(patch).length > 0)
      void writer.run({ id, patch, sent: { ...form } });
  }

  return { writer, clientErrors, savedAt, save };
}

interface EditorOptions {
  pageId: () => string | null;
  onCreated: (id: string) => void;
  onDeleted: () => void;
}

/** The page editor's state: the form, the saved copy, the save, the delete and the discard. */
export function useFlatpageEditor({ pageId, onCreated, onDeleted }: EditorOptions) {
  const pageQuery = useFlatpageQuery(pageId);
  const saved = computed(() => pageQuery.data.value ?? null);
  const state = useFollowingForm(pageId, saved);
  const { form, baseline, heldId, changes, fillForm } = state;
  const save = useFlatpageSave({ pageId, state, onCreated });
  const queryClient = useQueryClient();
  const viewer = useViewerId();
  const remover = useAdminMutation<string, void>({
    mutate: (id) => deleteFlatpage(id),
    invalidates: () => [
      ['admin', 'flatpages'],
      ['admin', 'flatpages-deleted'],
      PUBLIC_FLATPAGES_KEY,
    ],
    successText: () => translate('admin.pages.deletedToast'),
    onDone: (_result, id) => {
      // Nothing is left to save, so leaving the page must not ask about unsaved changes.
      fillForm(BLANK_FORM, null);
      queryClient.removeQueries({ queryKey: flatpageKey(id, viewer.value) });
      queryClient.removeQueries({ queryKey: ['admin', 'flatpage-revisions', id] });
      onDeleted();
    },
  });

  function clearFailures() {
    save.writer.reset();
    save.clientErrors.value = {};
    remover.reset();
  }
  watch(pageId, (_id, previousId) => {
    clearFailures();
    if (previousId !== null) save.savedAt.value = null;
  });

  function discard() {
    clearFailures();
    fillForm(saved.value ? bodyOf(saved.value) : baseline.value, heldId.value);
  }

  /** The URL error wins over the English backend text: the server's own refusal is re-worded under the box. */
  const fieldErrors = computed<FieldErrors>(() => {
    const url =
      save.clientErrors.value.url ??
      serverUrlError(save.writer.failure.value, canonicalUrl(form.url) ?? form.url);
    return {
      ...save.writer.fieldErrors.value,
      ...save.clientErrors.value,
      ...(url ? { url } : {}),
    };
  });

  /** Fields that differ from the saved page (or from a blank form for a new one): the save bar's count. */
  const dirtyCount = computed(() => Object.keys(changes.value).length);

  return { form, saved, pageQuery, ...save, remover, fieldErrors, discard, dirtyCount };
}
