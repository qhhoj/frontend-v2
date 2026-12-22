<script setup lang="ts">
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import StatePanel from '@/components/StatePanel.vue';
import AppButton from '@/components/ui/AppButton.vue';

const route = useRoute();
const router = useRouter();
/** The router records the previous in-app page; a visitor who opened the address directly has none to go back to. */
const canGoBack = computed(() => typeof window.history.state?.back === 'string');
</script>

<template>
  <section class="page-column [--page-width:var(--qh-page-form)] sm:py-16">
    <!-- An unknown address is a state panel with one Bit (the crying one), the way an unknown id is
         on the other pages. -->
    <StatePanel
      kind="notFound"
      is-page-heading
      :title="$t('notFound.title')"
      :body="$t('notFound.body')"
    >
      <AppButton v-if="canGoBack" data-testid="not-found-back" @click="router.back()">{{
        $t('notFound.back')
      }}</AppButton>
      <AppButton to="/problems">{{ $t('notFound.problems') }}</AppButton>
      <AppButton tone="primary" to="/">{{ $t('notFound.home') }}</AppButton>
      <p
        data-testid="requested-path"
        class="max-w-full basis-full text-center font-mono text-meta break-all text-muted-foreground"
      >
        {{ route.path }}
      </p>
    </StatePanel>
  </section>
</template>
