<script setup lang="ts" generic="Reason extends string">
import { computed, ref, useId, watch } from 'vue';
import AppButton from '@/components/ui/AppButton.vue';
import FormField from '@/components/ui/FormField.vue';
import Modal from '@/components/ui/Modal.vue';
import Notice from '@/components/ui/Notice.vue';
import RadioGroup from '@/components/ui/RadioGroup.vue';
import TextArea from '@/components/ui/TextArea.vue';

/** A report to the staff: a reason and an optional note. Each opening starts blank; emits `sent` when it landed. */
const props = defineProps<{
  title: string;
  body: string;
  reasonLabel: string;
  reasons: { value: Reason; label: string }[];
  noteLabel: string;
  noteOptional?: boolean;
  noteMax: number;
  confirmLabel: string;
  send: (reason: Reason, note: string) => Promise<unknown>;
  failureKeyOf: (error: unknown) => string;
}>();
const visible = defineModel<boolean>('visible', { required: true });
const emit = defineEmits<{ sent: [] }>();
const id = useId();
const reason = ref<Reason | null>(null);
const note = ref('');
const isBusy = ref(false);
const failureKey = ref<string | null>(null);
const isNoteTooLong = computed(() => note.value.length > props.noteMax);

watch(visible, (isOpen) => {
  if (!isOpen) return;
  reason.value = null;
  note.value = '';
  failureKey.value = null;
});

async function submit() {
  if (!reason.value || isNoteTooLong.value) return;
  isBusy.value = true;
  failureKey.value = null;
  try {
    await props.send(reason.value as Reason, note.value.trim());
    visible.value = false;
    emit('sent');
  } catch (error) {
    failureKey.value = props.failureKeyOf(error);
  } finally {
    isBusy.value = false;
  }
}
</script>

<template>
  <Modal v-model:visible="visible" size="sm" :title="title">
    <form :id="`${id}-form`" class="flex flex-col gap-5" @submit.prevent="submit">
      <p class="m-0 text-sm text-muted-foreground">{{ body }}</p>
      <RadioGroup
        v-model="reason"
        :name="`${id}-reason`"
        :legend="reasonLabel"
        :options="reasons"
      />
      <FormField :label="noteLabel" :optional="noteOptional" :input-id="`${id}-note`">
        <TextArea
          v-model="note"
          rows="3"
          :readonly="isBusy"
          :aria-invalid="isNoteTooLong || undefined"
        />
        <template #after>
          <span
            class="block text-right tabular-nums"
            :class="isNoteTooLong ? 'text-destructive' : 'text-muted-foreground'"
          >
            {{ note.length }} / {{ noteMax }}
          </span>
        </template>
      </FormField>
      <Notice v-if="failureKey" tone="danger" inline>{{ $t(failureKey) }}</Notice>
    </form>
    <template #footer>
      <div class="flex justify-end gap-2">
        <AppButton :disabled="isBusy" @click="visible = false">{{ $t('common.cancel') }}</AppButton>
        <AppButton
          tone="primary"
          type="submit"
          :form="`${id}-form`"
          :loading="isBusy"
          :disabled="reason === null || isNoteTooLong"
        >
          {{ confirmLabel }}
        </AppButton>
      </div>
    </template>
  </Modal>
</template>
