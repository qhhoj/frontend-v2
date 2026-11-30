<script setup lang="ts">
import AppButton from '@/components/ui/AppButton.vue';
import StatePanel from '@/components/StatePanel.vue';
</script>

<template>
  <section data-testid="contest-not-found" class="mx-auto w-full max-w-xl py-10">
    <StatePanel
      kind="notFound"
      is-page-heading
      :title="$t('contests.detail.notFoundTitle')"
      :body="$t('contests.detail.notFoundBody')"
    >
      <AppButton tone="primary" :to="{ name: 'contests' }">
        {{ $t('contests.detail.backToList') }}
      </AppButton>
    </StatePanel>
  </section>
</template>
