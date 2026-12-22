<script setup lang="ts">
import AppButton from '@/components/ui/AppButton.vue';
import { useMutation, useQueryClient } from '@tanstack/vue-query';
import { computed, ref } from 'vue';
import { banUser } from '@/api/users.api';
import { BAN_REASON_MAX_LENGTH } from '@/api/types/users';
import ConfirmDialog from '@/components/ConfirmDialog.vue';
import FormField from '@/components/ui/FormField.vue';
import Notice from '@/components/ui/Notice.vue';
import TextArea from '@/components/ui/TextArea.vue';
import { errorMessageKey } from '@/i18n/error-message';

/** Staff ban with a required reason. Once the page is read again, its header shows the ban and offers the unban. */
const props = defineProps<{ username: string }>();
const visible = ref(false);
const reason = ref('');
const canConfirm = computed(() => reason.value.trim().length > 0);
const queryClient = useQueryClient();

const ban = useMutation({
  mutationFn: () => banUser(props.username, reason.value.trim()),
  onSuccess: () => {
    visible.value = false;
    // Pending until the page shows the ban, so the opener cannot offer a second one meanwhile.
    return queryClient.invalidateQueries({ queryKey: ['users'] });
  },
});

function open() {
  ban.reset();
  visible.value = true;
}

function confirm() {
  if (canConfirm.value) ban.mutate();
}
</script>

<template>
  <AppButton tone="danger" data-testid="ban-open" :disabled="ban.isPending.value" @click="open">
    {{ $t('profile.ban.open') }}
  </AppButton>
  <ConfirmDialog
    v-model:visible="visible"
    :title="$t('profile.ban.title', { username })"
    :body="$t('profile.ban.body')"
    :confirm-label="$t('profile.ban.submit', { username })"
    :blocked-reason="$t('profile.ban.reasonRequired')"
    tone="danger"
    :busy="ban.isPending.value"
    :can-confirm="canConfirm"
    @confirm="confirm"
  >
    <FormField :label="$t('profile.ban.reason')" required>
      <TextArea v-model="reason" :maxlength="BAN_REASON_MAX_LENGTH" rows="4" />
    </FormField>
    <template #error>
      <Notice v-if="ban.isError.value" tone="danger" inline>
        {{ $t(errorMessageKey(ban.error.value)) }}
      </Notice>
    </template>
  </ConfirmDialog>
</template>
