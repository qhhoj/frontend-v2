<script setup lang="ts">
import { LogOut } from 'lucide-vue-next';
import { computed } from 'vue';
import SkeletonBlock from '@/components/SkeletonBlock.vue';
import AppButton from '@/components/ui/AppButton.vue';
import Menu from '@/components/ui/Menu.vue';
import type { MenuEntry } from '@/components/ui/Menu.vue';
import { ratingTextClass } from '@/lib/tier-classes';
import { useRoute } from 'vue-router';
import { useLogout } from '@/features/auth/use-logout';
import { useIsFirstNavigationPending } from '@/router/first-navigation';
import { translate } from '@/i18n';
import UserAvatar from '@/mascot/avatar/UserAvatar.vue';
import { useSessionStore } from '@/stores/session.store';
import { useAccountLinks } from './account-links';

const session = useSessionStore();
const route = useRoute();
const logout = useLogout();
/** Until the session answers, a neutral pill: never "Đăng nhập" for a viewer who may be signed in. */
const isSessionPending = useIsFirstNavigationPending();

const links = useAccountLinks();

/** Pages are real links (`to`, so a modified click opens a tab); sign-out is a command, set apart below them. */
const items = computed<MenuEntry[]>(() => [
  ...links.value.map((link) => ({ label: translate(link.labelKey), icon: link.icon, to: link.to })),
  { label: translate('account.logout'), icon: LogOut, run: () => void logout(), separated: true },
]);
</script>

<template>
  <template v-if="session.user">
    <Menu :items="items" :label="$t('account.menu', { username: session.user.username })">
      <template #trigger>
        <AppButton
          tone="secondary"
          class="max-w-36 gap-2.5 pr-1.5 pl-4 sm:max-w-48"
          :aria-label="$t('account.menu', { username: session.user.username })"
        >
          <span
            :class="['min-w-0 truncate', ratingTextClass(session.user.rating)]"
            :title="session.user.username"
            >{{ session.user.username }}</span
          >
          <UserAvatar :username="session.user.username" :size="28" class="shrink-0" />
        </AppButton>
      </template>
    </Menu>
  </template>
  <SkeletonBlock
    v-else-if="isSessionPending"
    pill
    data-testid="account-placeholder"
    class="h-(--qh-control) w-36"
  />
  <div v-else class="flex items-center gap-2">
    <AppButton :to="{ name: 'login', query: { redirect: route.fullPath } }">
      {{ $t('account.login') }}
    </AppButton>
    <AppButton tone="primary" :to="{ name: 'register', query: { redirect: route.fullPath } }">{{
      $t('account.register')
    }}</AppButton>
  </div>
</template>
