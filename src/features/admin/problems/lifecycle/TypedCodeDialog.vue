<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import ConfirmDialog from '@/components/ConfirmDialog.vue';
import AdminField from '../../ui/AdminField.vue';
import { INPUT } from '../../ui/controls';

/**
 * Confirm stays disabled until the typed text equals `code` exactly, with no trimming and with
 * case. A refusal shows inside the dialog.
 */
const props = withDefaults(
  defineProps<{
    code: string;
    title: string;
    body: string;
    confirmLabel: string;
    busy?: boolean;
    failureText?: string;
  }>(),
  { busy: false, failureText: '' },
);
const visible = defineModel<boolean>('visible', { required: true });
const emit = defineEmits<{ confirm: [typed: string] }>();
const typed = ref('');
const isExact = computed(() => typed.value === props.code);
watch(visible, (isOpen) => {
  if (isOpen) typed.value = '';
});
</script>

<template>
  <ConfirmDialog
    v-model:visible="visible"
    :title="title"
    :body="body"
    :confirm-label="confirmLabel"
    tone="danger"
    :busy="busy"
    :can-confirm="isExact"
    :error="failureText"
    @confirm="emit('confirm', typed)"
  >
    <AdminField
      v-slot="{ id, describedBy }"
      input-id="typed-problem-code"
      :label="$t('admin.lifecycle.typeCode', { code })"
    >
      <input
        :id="id"
        v-model="typed"
        :class="INPUT"
        class="font-mono"
        :aria-describedby="describedBy"
        autocomplete="off"
        spellcheck="false"
      />
    </AdminField>
  </ConfirmDialog>
</template>
