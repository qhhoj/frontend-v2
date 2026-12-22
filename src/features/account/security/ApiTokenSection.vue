<script setup lang="ts">
import Card from '@/components/ui/Card.vue';
import Notice from '@/components/ui/Notice.vue';
import { ref } from 'vue';
import { regenerateApiToken } from '@/api/account.api';
import CopyButton from '@/components/CopyButton.vue';
import AppButton from '@/components/ui/AppButton.vue';
import PasswordConfirmDialog from './PasswordConfirmDialog.vue';

/** The new token lives in this component only: leaving the page drops it for good (board SetSecurityA). */
const token = ref<string | null>(null);
const confirming = ref(false);

async function regenerate(password: string) {
  token.value = (await regenerateApiToken(password)).token;
}
</script>

<template>
  <Card
    padding="lg"
    class="flex flex-col gap-5 [&>header]:mb-0"
    :title="$t('settings.token.title')"
    :lead="$t('settings.token.lead')"
  >
    <template #actions>
      <AppButton @click="confirming = true">
        {{ $t('settings.token.create') }}
      </AppButton>
    </template>
    <template v-if="token">
      <Notice tone="warning">{{ $t('settings.token.copyNow') }}</Notice>
      <div class="flex flex-wrap items-center gap-3">
        <code
          class="min-w-0 flex-1 rounded-cell border border-border bg-muted px-3.5 py-3 font-mono text-sm font-semibold break-all"
          >{{ token }}</code
        >
        <CopyButton :text="token" :label="$t('settings.token.copy')" />
      </div>
    </template>
    <p class="text-meta leading-normal text-muted-foreground">{{ $t('settings.token.risk') }}</p>
    <PasswordConfirmDialog
      v-model:visible="confirming"
      :title="$t('settings.token.confirmTitle')"
      :body="$t('settings.token.confirmBody')"
      :confirm-label="$t('settings.token.create')"
      :action="regenerate"
    />
  </Card>
</template>
