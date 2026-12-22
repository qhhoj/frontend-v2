<script setup lang="ts">
import { ref, watch } from 'vue';
import ConfirmDialog from '@/components/ConfirmDialog.vue';
import FormField from '@/components/ui/FormField.vue';
import PasswordInput from '@/components/ui/PasswordInput.vue';
import AuthError from '@/features/auth/AuthError.vue';
import { useAuthAction } from '@/features/auth/use-auth-action';

/** A confirm step that asks for the current password. It closes, then emits `done`, once `action` succeeds. */
const props = defineProps<{
  title: string;
  body: string;
  confirmLabel: string;
  tone?: 'neutral' | 'danger';
  action: (password: string) => Promise<unknown>;
  /** A clearer text for a failure this action knows; null falls back to the usual one. */
  errorText?: (error: unknown) => string | null;
}>();
const visible = defineModel<boolean>('visible', { required: true });
const emit = defineEmits<{ done: [] }>();
const password = ref('');
/** Wraps the field, so a refused password gets the focus. */
const fieldsElement = ref<HTMLElement | null>(null);
const { pending, fieldErrors, summary, error, run, dismiss, reset } = useAuthAction(fieldsElement, [
  'currentPassword',
]);

watch(visible, (isOpen) => {
  password.value = '';
  if (isOpen) reset();
});

async function confirm() {
  if (!(await run(() => props.action(password.value)))) return;
  visible.value = false;
  emit('done');
}
</script>

<template>
  <ConfirmDialog
    v-model:visible="visible"
    :tone="tone"
    :title="title"
    :body="body"
    :confirm-label="confirmLabel"
    :busy="pending"
    :can-confirm="password !== ''"
    @confirm="confirm"
  >
    <div ref="fieldsElement">
      <FormField
        :label="$t('auth.changePassword.currentPassword')"
        :error="fieldErrors.currentPassword"
      >
        <PasswordInput
          v-model="password"
          name="currentPassword"
          autocomplete="current-password"
          @input="dismiss('currentPassword')"
        />
      </FormField>
    </div>
    <template #error><AuthError :text="errorText?.(error) ?? summary" /></template>
  </ConfirmDialog>
</template>
