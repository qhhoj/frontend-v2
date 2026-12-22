<script setup lang="ts">
import { useQueryClient } from '@tanstack/vue-query';
import { removeSecurityKey } from '@/api/account.api';
import { ApiError } from '@/api/client';
import type { SecurityKey } from '@/api/types/account';
import { useSessionStore } from '@/stores/session.store';
import PasswordConfirmDialog from './PasswordConfirmDialog.vue';
import { SECURITY_KEYS_KEY } from './security.queries';

/** "Xóa khóa bảo mật?": the backend wants the current password. */
const props = defineProps<{ securityKey: SecurityKey | null }>();
const visible = defineModel<boolean>('visible', { required: true });
const emit = defineEmits<{ removed: [key: SecurityKey] }>();
const session = useSessionStore();
const queryClient = useQueryClient();

async function remove(password: string) {
  try {
    await removeSecurityKey(props.securityKey!.id, password);
  } catch (error) {
    // Already removed in another tab: the stale row goes.
    if (error instanceof ApiError && error.status === 404) await refreshKeys();
    throw error;
  }
}
async function removed() {
  emit('removed', props.securityKey!);
  await refreshKeys();
}
async function refreshKeys() {
  await queryClient.invalidateQueries({ queryKey: SECURITY_KEYS_KEY });
  await session.refresh().catch(() => undefined);
}
</script>

<template>
  <PasswordConfirmDialog
    v-model:visible="visible"
    tone="danger"
    :title="$t('settings.keys.removeTitle')"
    :body="$t('settings.keys.removeBody', { name: securityKey?.name ?? '' })"
    :confirm-label="$t('settings.keys.removeConfirm')"
    :action="remove"
    @done="removed"
  />
</template>
