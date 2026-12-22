import { computed, ref, watch } from 'vue';
import type { Ref } from 'vue';
import { uploadProblemImage } from '@/api/problem-editing.api';
import { usePermissions } from '@/stores/use-permissions';
import { useSessionStore } from '@/stores/session.store';
import { useAdminMutation } from '../ui/use-admin-mutation';

/**
 * Staff and holders of `judge.can_upload_image` may upload, as the statement image endpoint
 * requires. A successful upload fills `logo`.
 */
export function useLogoUpload(logo: Ref<string>, isUploading: Ref<boolean>) {
  const session = useSessionStore();
  const { can } = usePermissions();
  const canUpload = computed(() => session.isStaff || can('judge.can_upload_image'));
  const hasFailed = ref(false);
  const upload = useAdminMutation({
    mutate: uploadProblemImage,
    onDone: (url: string) => (logo.value = url),
  });
  watch(upload.isPending, (pending) => (isUploading.value = pending));
  /** A new value (typed or uploaded) clears the broken-image hint and an earlier upload refusal. */
  watch(logo, () => {
    hasFailed.value = false;
    upload.reset();
  });
  return { canUpload, hasFailed, upload };
}
