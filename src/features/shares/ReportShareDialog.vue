<script setup lang="ts">
import { ApiError } from '@/api/client';
import { reportShare } from '@/api/shares.api';
import type { ShareReportReason } from '@/api/types/shares';
import ReportDialog from '@/components/ReportDialog.vue';
import { translate } from '@/i18n';
import { shareFailureKey } from './share-failure';

/** "Báo cáo nội dung này", once per person and share. Emits `sent` when it landed. */
const props = defineProps<{ code: string }>();
const visible = defineModel<boolean>('visible', { required: true });
defineEmits<{ sent: [] }>();
const NOTE_MAX = 500;
const REASONS: readonly ShareReportReason[] = ['contest', 'abuse', 'spam', 'other'];
const reasons = REASONS.map((value) => ({
  value,
  label: translate(`share.report.reason.${value}`),
}));
const send = (reason: ShareReportReason, note: string) => reportShare(props.code, reason, note);
const failureKeyOf = (error: unknown) =>
  error instanceof ApiError && error.code === 'conflict'
    ? 'share.report.duplicate'
    : shareFailureKey(error);
</script>

<template>
  <ReportDialog
    v-model:visible="visible"
    :title="$t('share.report.title')"
    :body="$t('share.report.body')"
    :reason-label="$t('share.report.reasonLabel')"
    :reasons="reasons"
    :note-label="$t('share.report.noteLabel')"
    note-optional
    :note-max="NOTE_MAX"
    :confirm-label="$t('share.report.confirm')"
    :send="send"
    :failure-key-of="failureKeyOf"
    @sent="$emit('sent')"
  />
</template>
