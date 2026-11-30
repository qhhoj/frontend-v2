<script setup lang="ts">
import { ref } from 'vue';
import type { ComponentInternalInstance } from 'vue';
import { useRouter } from 'vue-router';
import TooltipProvider from '@/components/ui/TooltipProvider.vue';
import AppShell from '@/features/shell/AppShell.vue';
import PendingPageSkeleton from '@/features/shell/PendingPageSkeleton.vue';
import StagingBanner from '@/features/shell/StagingBanner.vue';
import { useRouteEnter } from '@/features/shell/use-route-enter';

/** While the first navigation waits for the session, a public page shows a skeleton; sign-in and admin pages stay empty. */
const router = useRouter();
const isPublicTarget = !router.resolve(router.options.history.location).meta.layout;
/** The routed page, for its enter animation (the page's own root elements, so no wrapper changes any layout). */
const page = ref<{ $: ComponentInternalInstance } | null>(null);
useRouteEnter(() => page.value);
</script>

<template>
  <TooltipProvider>
    <StagingBanner />
    <AppShell>
      <RouterView v-slot="{ Component }">
        <component :is="Component" v-if="Component" ref="page" />
        <PendingPageSkeleton v-else-if="isPublicTarget" />
      </RouterView>
    </AppShell>
  </TooltipProvider>
</template>
