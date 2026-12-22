<script setup lang="ts">
import { computed, ref } from 'vue';
import { openWhileSet } from '@/lib/open-while-set';
import { useQueryClient } from '@tanstack/vue-query';
import { useRoute } from 'vue-router';
import { deleteShortLink } from '@/api/short-links.api';
import { translate } from '@/i18n';
import { pageFromQuery } from '@/lib/paging';
import type { ShortLink } from '@/api/types/short-links';
import ConfirmDialog from '@/components/ConfirmDialog.vue';
import AdminBit from '../shell/AdminBit.vue';
import AppButton from '@/components/ui/AppButton.vue';
import Drawer from '@/components/ui/Drawer.vue';
import AdminPageHeader from '../ui/AdminPageHeader.vue';
import AdminRefusal from '../ui/AdminRefusal.vue';
import { useAdminMutation } from '../ui/use-admin-mutation';
import ShortLinkCreateForm from './ShortLinkCreateForm.vue';
import ShortLinksTable from './ShortLinksTable.vue';
import { shortLinksKey, useAdminShortLinksQuery } from './short-links.queries';

const route = useRoute();
const isCreateOpen = ref(false);
const page = computed(() => pageFromQuery(route.query.page));
const { data, isPending, error, refetch } = useAdminShortLinksQuery(page);
const links = computed(() => data.value?.items ?? []);
/** The link waiting for "Xóa liên kết"; null closes the dialog. */
const pending = ref<ShortLink | null>(null);
const queryClient = useQueryClient();
const remove = useAdminMutation<string, void>({
  mutate: deleteShortLink,
  invalidates: () => [shortLinksKey],
  successText: (_result, code) => translate('admin.shortlinks.deleted', { code }),
  onDone: () => {
    // The copy button caches the automatic code of a page: a deleted one must not be offered again.
    queryClient.removeQueries({ queryKey: ['shortLinks'] });
    pending.value = null;
  },
});
const isConfirmOpen = openWhileSet(pending);
function askToRemove(link: ShortLink) {
  remove.reset();
  pending.value = link;
}
const confirmRemove = () => pending.value && void remove.run(pending.value.code);
/** The row is gone after a delete: focus goes to the table. */
const tableRegion = () => document.getElementById('short-links-table');
</script>

<template>
  <div class="flex flex-col gap-6">
    <AdminPageHeader
      :title="$t('admin.shell.screens.shortLinks')"
      :lead="$t('admin.shortlinks.lead')"
    >
      <template #actions>
        <AppButton tone="primary" data-testid="short-link-create" @click="isCreateOpen = true">
          {{ $t('admin.shortlinks.form.title') }}
        </AppButton>
      </template>
    </AdminPageHeader>
    <Drawer v-model:visible="isCreateOpen" :title="$t('admin.shortlinks.form.title')">
      <ShortLinkCreateForm @cancel="isCreateOpen = false" />
    </Drawer>
    <ShortLinksTable
      :links="links"
      :meta="data?.meta"
      :loading="isPending"
      :error="error"
      @remove="askToRemove"
      @retry="refetch()"
    >
      <template #empty>
        <div class="flex flex-col items-center gap-3 p-6 text-center">
          <AdminBit placement="empty" />
          <p>{{ $t('admin.shortlinks.table.empty') }}</p>
        </div>
      </template>
    </ShortLinksTable>
    <ConfirmDialog
      v-model:visible="isConfirmOpen"
      tone="danger"
      :title="$t('admin.shortlinks.confirm.title', { code: pending?.code ?? '' })"
      :body="$t('admin.shortlinks.confirm.body')"
      :confirm-label="$t('admin.shortlinks.confirm.confirm')"
      :busy="remove.isPending.value"
      :return-focus-to="tableRegion"
      @confirm="confirmRemove"
    >
      <template #error>
        <AdminRefusal :failure="remove.failure.value" />
      </template>
    </ConfirmDialog>
  </div>
</template>
