<script setup lang="ts">
import { useRouter } from 'vue-router';
import StatePanel from '@/components/StatePanel.vue';
import AppButton from '@/components/ui/AppButton.vue';

const router = useRouter();
/** The server answers 404 for an unknown scope and for one the viewer may not edit, so the card names neither. */
const backToList = () => router.push({ name: 'admin-similarity' });
</script>

<template>
  <StatePanel
    kind="notFound"
    :title="$t('admin.similarity.notFound.title')"
    :body="$t('admin.similarity.notFound.body')"
  >
    <AppButton @click="backToList">{{ $t('admin.similarity.notFound.back') }}</AppButton>
  </StatePanel>
</template>
