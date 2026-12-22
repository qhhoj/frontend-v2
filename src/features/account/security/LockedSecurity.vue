<script setup lang="ts">
import Card from '@/components/ui/Card.vue';
import Notice from '@/components/ui/Notice.vue';
import AppButton from '@/components/ui/AppButton.vue';

/**
 * Actions that are locked while viewing as another user. Ending all of that user's sessions is not
 * for the viewer to do.
 */
const LOCKED_ACTIONS = [
  {
    titleKey: 'settings.password.title',
    actionKey: 'settings.password.title',
    reasonKey: 'settings.locked.reason',
  },
  {
    titleKey: 'settings.twoFactor.title',
    actionKey: 'settings.totp.wizardTitle',
    reasonKey: 'settings.locked.reason',
  },
  {
    titleKey: 'settings.token.title',
    actionKey: 'settings.token.create',
    reasonKey: 'settings.locked.reason',
  },
  {
    titleKey: 'settings.logoutAll.title',
    actionKey: 'settings.logoutAll.action',
    reasonKey: 'settings.locked.logoutAllReason',
  },
] as const;
</script>

<template>
  <Card
    padding="lg"
    class="flex flex-col gap-5 [&>header]:mb-0"
    :title="$t('settings.locked.title')"
    :lead="$t('settings.locked.lead')"
  >
    <Notice tone="warning" bit="security">{{ $t('settings.locked.notice') }}</Notice>
    <ul class="m-0 flex list-none flex-col p-0">
      <li
        v-for="action in LOCKED_ACTIONS"
        :key="action.titleKey"
        data-locked-action
        class="flex flex-wrap items-center gap-3.5 border-t border-border py-3.5 first:border-t-0"
      >
        <span class="flex min-w-0 flex-1 flex-col gap-0.5">
          <strong class="font-semibold">{{ $t(action.titleKey) }}</strong>
          <span class="text-meta text-muted-foreground">{{ $t(action.reasonKey) }}</span>
        </span>
        <AppButton disabled>{{ $t(action.actionKey) }}</AppButton>
      </li>
    </ul>
  </Card>
</template>
