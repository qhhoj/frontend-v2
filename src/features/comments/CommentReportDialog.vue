<script setup lang="ts">
import { reportComment } from '@/api/comments.api';
import { COMMENT_REPORT_NOTE_MAX_LENGTH, COMMENT_REPORT_REASONS } from '@/api/types/comments';
import type { CommentReportReason } from '@/api/types/comments';
import ReportDialog from '@/components/ReportDialog.vue';
import { translate } from '@/i18n';
import { reportFailureKey } from './comment-failure';

/** "Report" on a comment, once per user and comment. Emits `sent` when it landed. */
const props = defineProps<{ commentId: string; author: string }>();
const visible = defineModel<boolean>('visible', { required: true });
defineEmits<{ sent: [] }>();
const reasons = COMMENT_REPORT_REASONS.map((value) => ({
  value,
  label: translate(`comments.report.reason.${value}`),
}));
const send = (reason: CommentReportReason, note: string) =>
  reportComment(props.commentId, { reason, ...(note ? { note } : {}) });
</script>

<template>
  <ReportDialog
    v-model:visible="visible"
    :title="$t('comments.report.title', { author })"
    :body="$t('comments.report.body')"
    :reason-label="$t('comments.report.reasonLabel')"
    :reasons="reasons"
    :note-label="$t('comments.report.noteLabel')"
    :note-max="COMMENT_REPORT_NOTE_MAX_LENGTH"
    :confirm-label="$t('comments.report.confirm')"
    :send="send"
    :failure-key-of="reportFailureKey"
    @sent="$emit('sent')"
  />
</template>
