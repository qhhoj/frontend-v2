<script setup lang="ts">
import { useMutation, useQueryClient } from '@tanstack/vue-query';
import { Sparkles } from '@lucide/vue';
import { computed, ref } from 'vue';
import { updateContest } from '@/api/contest-editing.api';
import type { ContestDetail } from '@/api/types/contests';
import ConfirmDialog from '@/components/ConfirmDialog.vue';
import AppButton from '@/components/ui/AppButton.vue';
import Notice from '@/components/ui/Notice.vue';
import { errorMessageKey } from '@/i18n/error-message';
import { isFrozenAt, phaseAt } from '@/lib/contest-time';
import { useNow } from '@/lib/use-now';

/**
 * The freeze notice. After the end the board stays frozen until an editor publishes it, which sets
 * `frozenLastMinutes` to 0.
 */
const props = defineProps<{ contest: ContestDetail; isBoardFrozen: boolean }>();
const now = useNow();
const queryClient = useQueryClient();
const isEnded = computed(() => phaseAt(props.contest, now.value) === 'ended');
/** Editors read the live board (`frozen: false`), so after the end the contest's own freeze decides for them. */
const isAwaitingPublish = computed(
  () => isEnded.value && isFrozenAt(props.contest, now.value) && props.contest.viewer.canEdit,
);
const isShown = computed(() => props.isBoardFrozen || isAwaitingPublish.value);
const isConfirming = ref(false);
const publish = useMutation({
  mutationFn: () => updateContest(props.contest.key, { frozenLastMinutes: 0 }),
  onSuccess: async () => {
    isConfirming.value = false;
    await queryClient.invalidateQueries({ queryKey: ['contests'] });
  },
});
const ask = () => {
  publish.reset();
  isConfirming.value = true;
};
</script>

<template>
  <Notice
    v-if="isShown && !isEnded"
    inline
    role="status"
    tone="warning"
    data-testid="freeze-notice"
  >
    <strong class="font-semibold">{{ $t('ranking.frozenTitle') }}.</strong>
    {{
      $t('ranking.frozenBody', { minutes: contest.frozenLastMinutes }, contest.frozenLastMinutes)
    }}
  </Notice>
  <Notice v-else-if="isShown" inline role="status" tone="warning" data-testid="freeze-notice">
    <strong class="font-semibold">{{ $t('ranking.awaitingPublish.title') }}.</strong>
    {{
      contest.viewer.canEdit
        ? $t(
            'ranking.awaitingPublish.editorBody',
            { minutes: contest.frozenLastMinutes },
            contest.frozenLastMinutes,
          )
        : $t(
            'ranking.awaitingPublish.body',
            { minutes: contest.frozenLastMinutes },
            contest.frozenLastMinutes,
          )
    }}
    <template v-if="contest.viewer.canEdit" #action>
      <AppButton tone="link" data-testid="publish-results" @click="ask">
        <template #icon><Sparkles class="size-4" aria-hidden="true" /></template>
        {{ $t('ranking.awaitingPublish.button') }}
      </AppButton>
    </template>
  </Notice>
  <ConfirmDialog
    v-model:visible="isConfirming"
    :title="$t('ranking.awaitingPublish.confirmTitle')"
    :body="$t('ranking.awaitingPublish.confirmBody')"
    :confirm-label="$t('ranking.awaitingPublish.button')"
    :busy="publish.isPending.value"
    :error="publish.error.value ? $t(errorMessageKey(publish.error.value)) : null"
    @confirm="publish.mutate()"
  />
</template>
