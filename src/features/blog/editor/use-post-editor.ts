import { computed, reactive, ref, watch } from 'vue';
import type { Ref } from 'vue';
import { useQueryClient } from '@tanstack/vue-query';
import { useRouter } from 'vue-router';
import { createPost, updatePost } from '@/api/blog.api';
import type { PostCreateBody } from '@/api/blog.api';
import type { PostDetail } from '@/api/types/blog';
import { hasPermission } from '@/lib/permissions';
import { useSessionStore } from '@/stores/session.store';
import type { FieldErrors } from '@/features/admin/ui/admin-errors';
import { useAdminMutation } from '@/features/admin/ui/use-admin-mutation';
import { usePostQuery } from '../blog.queries';
import {
  checkPostForm,
  createBodyOf,
  emptyPostForm,
  patchOf,
  postFormOf,
  publishFieldsFor,
  publishModeOf,
} from './post-form';
import type { PostForm, PostFieldRights, PublishMode } from './post-form';

/** What the signed-in viewer may set; the backend checks the same permissions. */
function usePostFieldRights() {
  const session = useSessionStore();
  return computed<PostFieldRights>(() => ({
    staff: hasPermission(session.user, 'judge.edit_all_post'),
    pin: hasPermission(session.user, 'judge.pin_post'),
    markGlobal: hasPermission(session.user, 'judge.mark_global_post'),
  }));
}

const copyOf = (form: PostForm): PostForm => JSON.parse(JSON.stringify(form)) as PostForm;
const isSame = (first: unknown, second: unknown) =>
  JSON.stringify(first) === JSON.stringify(second);

/**
 * The form follows the post on screen: blank for a new post, filled once per post id (the router reuses this page between
 * `/blog/new` and each `/blog/:id/edit`). `baseline` is what the server holds, so a save sends only the changes.
 */
function usePostFormState(postId: () => string | null, post: () => PostDetail | undefined) {
  const form = reactive<PostForm>(emptyPostForm());
  const baseline = ref<PostForm | null>(null);
  const filledFor = ref<string | null>();
  /** Takes the server's copy; with `sent`, a field changed since it was sent keeps what was typed. */
  const fill = (loaded: PostDetail, sent?: PostForm) => {
    const stored = postFormOf(loaded);
    const typed = sent
      ? Object.entries(copyOf(form)).filter(
          ([field, value]) => !isSame(value, sent[field as keyof PostForm]),
        )
      : [];
    filledFor.value = loaded.id;
    baseline.value = stored;
    Object.assign(form, postFormOf(loaded), Object.fromEntries(typed));
  };
  watch(
    [postId, post],
    ([id, loaded]) => {
      if (id === null && filledFor.value !== null) {
        filledFor.value = null;
        baseline.value = null;
        Object.assign(form, emptyPostForm());
      } else if (id !== null && loaded?.id === id && filledFor.value !== id) fill(loaded);
    },
    { immediate: true },
  );
  const isFilled = computed(() => filledFor.value === postId());
  return { form, baseline, fill, isFilled };
}

/** `draft` saves as a draft; `publish` makes a draft public now and keeps a chosen schedule; `keep` saves the visibility as chosen. */
export type SaveIntent = 'draft' | 'publish' | 'keep';

const isLive = (post: PostDetail) =>
  post.visible && new Date(post.publishOn).getTime() <= Date.now();

const targetModeOf = (intent: SaveIntent, current: PublishMode): PublishMode => {
  if (intent === 'draft') return 'draft';
  return intent === 'publish' && current === 'draft' ? 'public' : current;
};

/**
 * The visibility radio: an explicit choice (editing the time never flips it), read again after each save. A live
 * post made public again keeps the time it went live.
 */
function usePublishMode(form: PostForm, baseline: Ref<PostForm | null>, isPostLive: Ref<boolean>) {
  const chosen = ref<PublishMode>('draft');
  watch(baseline, (saved) => (chosen.value = saved ? publishModeOf(form) : 'draft'), {
    immediate: true,
  });
  const fieldsFor = (next: PublishMode) =>
    publishFieldsFor(form, next, isPostLive.value ? (baseline.value?.publishOn ?? null) : null);
  const mode = computed<PublishMode>({
    get: () => chosen.value,
    set: (next) => {
      chosen.value = next;
      Object.assign(form, fieldsFor(next));
    },
  });
  return { mode, fieldsFor };
}

/**
 * The create or edit request; a save that leaves the post live opens it. A draft or scheduled one stays in the editor, and so
 * does one with text typed since it was sent.
 */
function usePostWriter(
  postId: () => string | null,
  { form, baseline, fill }: ReturnType<typeof usePostFormState>,
  body: () => PostCreateBody,
  isDirty: () => boolean,
  isOpeningEditor: Ref<boolean>,
) {
  const router = useRouter();
  const queryClient = useQueryClient();
  let sent = copyOf(form);
  /** A new post moves to its own address with the form as it is, so the leave guard stays quiet. */
  const openEditor = (id: string) => {
    isOpeningEditor.value = true;
    void router
      .replace({ name: 'post-edit', params: { id } })
      .finally(() => (isOpeningEditor.value = false));
  };
  return useAdminMutation({
    mutate: () => {
      const id = postId();
      sent = copyOf(form);
      return id === null ? createPost(body()) : updatePost(id, patchOf(baseline.value!, form));
    },
    invalidates: () => [['admin', 'posts']],
    onDone: (saved: PostDetail) => {
      void queryClient.invalidateQueries({ queryKey: ['posts'] });
      void queryClient.invalidateQueries({ queryKey: ['organizations', 'posts'] });
      fill(saved, sent);
      if (isLive(saved) && !isDirty()) void router.push({ name: 'post', params: { id: saved.id } });
      else if (postId() === null) openEditor(saved.id);
    },
  });
}

/**
 * The blog post editor (legacy `BlogPostCreate` / `BlogPostEdit`): `postId` null writes a new post, for the organization
 * chosen in `organization` (a slug; null for a personal post).
 */
export function usePostEditor(postId: () => string | null, organization: Ref<string | null>) {
  const rights = usePostFieldRights();
  const query = usePostQuery(() => postId() ?? '', { staleTime: 0 });
  /** Only a copy read since the editor opened: an older one would put back text already replaced. */
  const post = computed(() =>
    postId() && query.isFetchedAfterMount.value && !query.isError.value
      ? query.data.value
      : undefined,
  );
  const state = usePostFormState(postId, () => post.value);
  const { form, baseline } = state;
  const isPostLive = computed(() => (post.value ? isLive(post.value) : false));
  const { mode, fieldsFor } = usePublishMode(form, baseline, isPostLive);
  const hasChanges = () => !baseline.value || Object.keys(patchOf(baseline.value, form)).length > 0;
  const isDirty = computed(() =>
    baseline.value ? hasChanges() : form.title !== '' || form.content !== '',
  );
  const isOpeningEditor = ref(false);
  const writer = usePostWriter(
    postId,
    state,
    () => createBodyOf(form, rights.value, organization.value),
    () => isDirty.value,
    isOpeningEditor,
  );
  const clientErrors = ref<FieldErrors>({});
  const isNothingToSave = ref(false);

  /** Checks the form as it would be saved before changing the radio, so a refused save leaves the choice alone. */
  function save(intent: SaveIntent) {
    writer.reset();
    isNothingToSave.value = false;
    const target = targetModeOf(intent, mode.value);
    clientErrors.value = checkPostForm({ ...form, ...fieldsFor(target) }, target);
    if (Object.keys(clientErrors.value).length > 0) return;
    mode.value = target;
    if (hasChanges()) void writer.run(undefined);
    else isNothingToSave.value = true;
  }

  /** What the leave guard asks about: unsaved text, except while a new post moves to its own address. */
  const hasUnsavedChanges = computed(() => isDirty.value && !isOpeningEditor.value);
  const errors = computed(() => ({ ...writer.fieldErrors.value, ...clientErrors.value }));
  return {
    query,
    isFilled: state.isFilled,
    post,
    form,
    mode,
    rights,
    errors,
    isDirty,
    hasUnsavedChanges,
    isPostLive,
    isNothingToSave,
    writer,
    save,
  };
}
