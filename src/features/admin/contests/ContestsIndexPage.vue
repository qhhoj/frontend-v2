<script setup lang="ts">
import { Plus } from 'lucide-vue-next';
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRoute } from 'vue-router';
import AppButton from '@/components/ui/AppButton.vue';
import PageHeader from '@/components/ui/PageHeader.vue';
import { usePermissions } from '@/stores/use-permissions';
import { ADMIN_SCREENS } from '../admin-screens';
import { navCrumbsOf } from '../shell/admin-nav';
import ContestList from './list/ContestList.vue';

const { canAny } = usePermissions();
const { t } = useI18n();
const route = useRoute();
const crumbs = computed(() => navCrumbsOf(route.path, t));
</script>

<template>
  <div class="flex flex-col gap-6">
    <PageHeader
      :crumbs="crumbs"
      :title="$t('admin.contests.index.title')"
      :lead="$t('admin.contests.index.lead')"
    >
      <template #actions>
        <AppButton
          v-if="canAny(ADMIN_SCREENS.contestNew.permission)"
          tone="primary"
          :to="{ name: 'admin-contestNew' }"
        >
          <template #icon><Plus aria-hidden="true" class="size-4" :stroke-width="1.75" /></template>
          {{ $t('admin.contests.index.create') }}
        </AppButton>
      </template>
    </PageHeader>
    <ContestList />
  </div>
</template>
