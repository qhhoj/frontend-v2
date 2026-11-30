<script setup lang="ts">
import AdminStatus from './AdminStatus.vue';
import { failureTextOf } from './admin-errors';

/** A failed write's refused line; nothing while `failure` is empty. */
defineProps<{ failure: unknown }>();
</script>

<template>
  <AdminStatus v-if="failure" kind="refused" :text="failureTextOf(failure)" />
</template>
