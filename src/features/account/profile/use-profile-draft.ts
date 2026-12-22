import { computed, ref, watch } from 'vue';
import { ApiError } from '@/api/client';
import { fetchProfile } from '@/api/profile.api';
import type { Profile } from '@/api/types/profile';
import { useSessionStore } from '@/stores/session.store';
import { useProfileQuery } from '../profile.queries';
import { useProfileUpdate } from '../use-profile-save';
import {
  changedFields,
  copyDraft,
  draftOf,
  lengthProblems,
  mergedOrganizationIds,
  settleAfterSave,
  withOrganizationsOf,
  withRebasedOrganizations,
} from './profile-draft';
import type { ProfileDraft } from './profile-draft';

/**
 * The draft and what it differs in. The first profile answer starts it and later ones never replace typing; they only
 * move the organizations, which change on other pages while this form keeps its copy.
 */
function useDraftState(source: () => Profile | undefined) {
  const draft = ref<ProfileDraft | null>(null);
  const saved = ref<ProfileDraft | null>(null);
  function adoptOrganizations(profile: Profile) {
    if (!saved.value || !draft.value) return;
    const base = saved.value.organizationIds;
    saved.value = withOrganizationsOf(saved.value, profile);
    draft.value = {
      ...draft.value,
      organizationIds: mergedOrganizationIds(
        draft.value.organizationIds,
        base,
        saved.value.organizationIds,
      ),
    };
  }
  watch(
    source,
    (profile) => {
      if (!profile) return;
      if (saved.value) return adoptOrganizations(profile);
      saved.value = draftOf(profile);
      draft.value = draftOf(profile);
    },
    { immediate: true },
  );
  const patch = computed(() =>
    draft.value && saved.value ? changedFields(draft.value, saved.value) : {},
  );
  const changedCount = computed(() => Object.keys(patch.value).length);
  const dirty = computed(() => changedCount.value > 0);
  const problems = computed(() => (draft.value ? lengthProblems(draft.value) : []));
  const reset = () => {
    if (saved.value) draft.value = copyDraft(saved.value);
  };
  const forget = () => {
    draft.value = null;
    saved.value = null;
  };
  return {
    draft,
    saved,
    patch,
    changedCount,
    dirty,
    problems,
    reset,
    forget,
    adoptOrganizations,
  };
}
type DraftState = ReturnType<typeof useDraftState>;
type Refetch = () => Promise<{ data: Profile | undefined }>;

/**
 * A 409 has two causes: an admin tried to leave an organization, or the memberships changed elsewhere. Either way the
 * server's list becomes the baseline, and the draft is rebased onto it (see `rebaseOrganizationIds`), so a retry never
 * removes an organization the viewer did not see removed.
 */
async function reloadOrganizations(form: DraftState, refetch: Refetch) {
  const { data } = await refetch();
  if (!data || !form.saved.value) return;
  form.saved.value = withOrganizationsOf(form.saved.value, data);
  if (form.draft.value) form.draft.value = withRebasedOrganizations(form.draft.value, data);
}

/** All-or-nothing saves of the changed keys; over-long texts never leave the browser. */
function useDraftSaving(form: DraftState, refetch: Refetch) {
  const session = useSessionStore();
  const update = useProfileUpdate();
  const pending = ref(false);
  const error = ref<unknown>(null);
  const attempted = ref(false);
  /** When the last save succeeded: the save bar says "Đã lưu lúc 10:42". */
  const savedAt = ref<Date | null>(null);

  /** `organizations` is sent as the whole list, so it is built on the current one: a missing entry means "leave". */
  async function send(isSameViewer: () => boolean) {
    if (form.patch.value.organizations) {
      const current = await fetchProfile();
      if (!isSameViewer()) return;
      form.adoptOrganizations(current);
    }
    // The current list may already be what the viewer asked for.
    if (!form.draft.value || !form.dirty.value) return;
    const sent = copyDraft(form.draft.value);
    const stored = draftOf(await update(form.patch.value));
    if (!isSameViewer()) return;
    form.draft.value = settleAfterSave(form.draft.value, sent, stored);
    form.saved.value = stored;
  }

  async function save(): Promise<boolean> {
    if (!form.dirty.value || pending.value) return false;
    attempted.value = true;
    if (form.problems.value.length) return false;
    const viewerId = session.user?.id;
    const isSameViewer = () => session.user?.id === viewerId;
    pending.value = true;
    error.value = null;
    try {
      await send(isSameViewer);
      if (!isSameViewer()) return false;
      savedAt.value = new Date();
      attempted.value = false;
      return true;
    } catch (caught) {
      if (!isSameViewer()) return false;
      error.value = caught;
      if (caught instanceof ApiError && caught.code === 'conflict')
        await reloadOrganizations(form, refetch);
      return false;
    } finally {
      pending.value = false;
    }
  }
  const clear = () => {
    error.value = null;
    attempted.value = false;
  };
  const forget = () => {
    clear();
    savedAt.value = null;
  };
  return { pending, error, attempted, savedAt, save, clear, forget };
}

/** The profile form: draft, length problems, the save and its failure, undo. */
export function useProfileDraft() {
  const session = useSessionStore();
  const query = useProfileQuery();
  const form = useDraftState(() => query.data.value);
  const { forget: forgetSaving, ...saving } = useDraftSaving(form, () => query.refetch());
  const undo = () => {
    form.reset();
    saving.clear();
  };
  let ownerId = session.user?.id;
  // Another account on the same page starts over. An ended session keeps the text for the same viewer's return.
  watch(
    () => session.user?.id,
    (userId) => {
      if (!userId || userId === ownerId) return;
      ownerId = userId;
      form.forget();
      forgetSaving();
    },
    { flush: 'sync' },
  );
  const { draft, saved, dirty, changedCount, problems } = form;
  return { query, draft, saved, dirty, changedCount, problems, undo, ...saving };
}
