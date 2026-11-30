<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRoute } from 'vue-router';
import QueryState from '@/components/QueryState.vue';
import StatePanel from '@/components/StatePanel.vue';
import AppButton from '@/components/ui/AppButton.vue';
import PageHeader from '@/components/ui/PageHeader.vue';
import { navCrumbsOf } from '../shell/admin-nav';
import LanguageForm from './LanguageForm.vue';
import { useLanguagesAdminQuery } from './languages.queries';

/** One page for "new" and "edit": the route decides, and an edit finds its language in the list already loaded. */
const route = useRoute();
const { t } = useI18n();
const crumbs = computed(() => navCrumbsOf(route.path, t));
const isNew = computed(() => route.name === 'admin-languageNew');
const routeKey = computed(() => String(route.params.key ?? ''));
const { data, isPending, error, refetch } = useLanguagesAdminQuery({ enabled: () => !isNew.value });
const language = computed(() => data.value?.find((entry) => entry.key === routeKey.value) ?? null);
</script>

<template>
  <div class="flex flex-col gap-6">
    <PageHeader
      :crumbs="crumbs"
      :title="
        isNew
          ? $t('admin.languages.form.addTitle')
          : $t('admin.languages.form.editTitle', { key: routeKey })
      "
    />
    <LanguageForm v-if="isNew" :language="null" />
    <QueryState v-else :loading="isPending" :error="error" @retry="refetch()">
      <LanguageForm v-if="language" :key="language.id" :language="language" />
      <StatePanel
        v-else
        kind="notFound"
        :title="$t('admin.languages.form.notFound', { key: routeKey })"
      >
        <AppButton :to="{ name: 'admin-languages' }">{{
          $t('admin.languages.form.back')
        }}</AppButton>
      </StatePanel>
    </QueryState>
  </div>
</template>
