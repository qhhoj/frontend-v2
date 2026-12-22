<script setup lang="ts">
import Card from '@/components/ui/Card.vue';
import { useQueryClient } from '@tanstack/vue-query';
import { computed, ref } from 'vue';
import { removeSocialLink } from '@/api/account.api';
import { ApiError } from '@/api/client';
import AppButton from '@/components/ui/AppButton.vue';
import Notice from '@/components/ui/Notice.vue';
import { SOCIAL_PROVIDER_LABELS } from '@/features/auth/social-providers';
import { translate } from '@/i18n';
import PasswordConfirmDialog from './PasswordConfirmDialog.vue';
import { SOCIAL_LINKS_KEY, useSocialLinksQuery } from './security.queries';

/** The social accounts that sign in to this account, each with "Gỡ liên kết". Left out while there is none. */
const links = useSocialLinksQuery();
const queryClient = useQueryClient();
const providers = computed(() => links.data.value?.providers ?? []);
const removing = ref('');
const confirming = ref(false);
const done = ref<string | null>(null);

/** A provider the build has no label for keeps its stored name. */
const providerName = (slug: string): string =>
  (SOCIAL_PROVIDER_LABELS as Record<string, string>)[slug] ?? slug;

/** The backend refuses with a 409 `password_unusable` issue when the account has no password to fall back on. */
const errorText = (error: unknown) =>
  error instanceof ApiError && error.issues.some((issue) => issue.code === 'password_unusable')
    ? translate('settings.social.passwordUnusable')
    : null;

function askToRemove(slug: string) {
  removing.value = slug;
  confirming.value = true;
}
const remove = (password: string) => removeSocialLink(removing.value, password);
async function removed() {
  done.value = translate('settings.social.removed', { name: providerName(removing.value) });
  await queryClient.invalidateQueries({ queryKey: SOCIAL_LINKS_KEY });
}
</script>

<template>
  <Card
    v-if="providers.length || done"
    padding="lg"
    class="flex flex-col gap-5 [&>header]:mb-0"
    :title="$t('settings.social.title')"
    :lead="$t('settings.social.lead')"
  >
    <Notice v-if="done" tone="success">{{ done }}</Notice>
    <ul v-if="providers.length" class="m-0 flex list-none flex-col gap-2 p-0">
      <li
        v-for="slug in providers"
        :key="slug"
        data-social-link
        class="flex flex-wrap items-center gap-3 rounded-row border border-border bg-muted px-3.5 py-2.5"
      >
        <strong class="min-w-0 flex-1 font-semibold break-words">{{ providerName(slug) }}</strong>
        <AppButton
          tone="danger"
          :aria-label="$t('settings.social.removeLabel', { name: providerName(slug) })"
          @click="askToRemove(slug)"
        >
          {{ $t('settings.social.remove') }}
        </AppButton>
      </li>
    </ul>
    <PasswordConfirmDialog
      v-model:visible="confirming"
      tone="danger"
      :title="$t('settings.social.removeTitle', { name: providerName(removing) })"
      :body="$t('settings.social.removeBody', { name: providerName(removing) })"
      :confirm-label="$t('settings.social.remove')"
      :action="remove"
      :error-text="errorText"
      @done="removed"
    />
  </Card>
</template>
