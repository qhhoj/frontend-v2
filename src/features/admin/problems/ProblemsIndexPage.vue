<script setup lang="ts">
import { Plus } from '@lucide/vue';
import { useSessionStore } from '@/stores/session.store';
import { usePermissions } from '@/stores/use-permissions';
import { canUseAdmin } from '../admin-access';
import AppButton from '@/components/ui/AppButton.vue';
import AdminPageHeader from '../ui/AdminPageHeader.vue';
import ProblemSearchList from '../search/ProblemSearchList.vue';
import { ADMIN_SCREENS } from '../admin-screens';
import ProblemImportMenu from './ProblemImportMenu.vue';
import ProblemsIndexTabs from './lifecycle/ProblemsIndexTabs.vue';

/**
 * `/admin/problems`: header (create, import) with the list tabs under the title, then the filter
 * bar and table in one card.
 */
const { canAny } = usePermissions();
const session = useSessionStore();
</script>

<template>
  <div class="flex flex-col gap-4">
    <AdminPageHeader :title="$t('admin.shell.screens.problems')">
      <template #actions>
        <ProblemImportMenu v-if="canUseAdmin(session.user, ADMIN_SCREENS.problemImport)" />
        <AppButton
          v-if="canAny(ADMIN_SCREENS.problemNew.permission)"
          tone="primary"
          :to="{ name: 'admin-problemNew' }"
        >
          <template #icon><Plus aria-hidden="true" class="size-4" :stroke-width="1.75" /></template>
          {{ $t('admin.shell.dashboard.actions.problemNew') }}
        </AppButton>
      </template>
      <template #tabs><ProblemsIndexTabs /></template>
    </AdminPageHeader>
    <ProblemSearchList />
  </div>
</template>
