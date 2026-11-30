<script setup lang="ts">
import { useSessionStore } from '@/stores/session.store';

/** AGPL-3.0 §13: every visitor is offered the source of the running site (frontend commit; backend and judge in the same org). */
const SOURCE_URL = 'https://github.com/qhhoj';
const session = useSessionStore();
</script>

<template>
  <footer
    data-testid="app-footer"
    class="page-gutter mt-6 flex flex-wrap items-center gap-x-4 border-t border-border pt-2 pb-[calc(max(1.5rem,env(safe-area-inset-bottom))+var(--dock-height,0px))] text-meta text-muted-foreground"
  >
    <span>© QHHOJ</span>
    <a
      data-testid="source-link"
      :href="SOURCE_URL"
      class="inline-flex min-h-10 touch:min-h-11 items-center underline-offset-4 hover:text-foreground hover:underline"
      rel="noopener"
      >{{ $t('footer.source') }}</a
    >
    <RouterLink
      :to="{ name: 'runtimes' }"
      data-testid="runtimes-footer"
      class="inline-flex min-h-10 touch:min-h-11 items-center underline-offset-4 hover:text-foreground hover:underline"
      >{{ $t('footer.runtimes') }}</RouterLink
    >
    <RouterLink
      v-if="session.status === 'authenticated'"
      :to="{ name: 'tickets' }"
      data-testid="support-footer"
      class="inline-flex min-h-10 touch:min-h-11 items-center underline-offset-4 hover:text-foreground hover:underline"
      >{{ $t('footer.support') }}</RouterLink
    >
  </footer>
</template>
