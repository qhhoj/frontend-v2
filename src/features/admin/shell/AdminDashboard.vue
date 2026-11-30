<script setup lang="ts">
import PageHeader from '@/components/ui/PageHeader.vue';
import AppButton from '@/components/ui/AppButton.vue';
import Card from '@/components/ui/Card.vue';
import SplitLayout from '@/components/ui/SplitLayout.vue';
import type { MenuEntry } from '@/components/ui/Menu.vue';
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { CloudDownload, Plus, Trophy } from 'lucide-vue-next';
import { useSessionStore } from '@/stores/session.store';
import { canUseAdmin } from '../admin-access';
import { ADMIN_SCREENS, adminRouteName } from '../admin-screens';
import RecentChangesCard from '../audit/RecentChangesCard.vue';
import AdminBit from './AdminBit.vue';
import { QUICK_ACTIONS } from './admin-nav';
import OverviewTile from './overview/OverviewTile.vue';
import OverviewTiles from './overview/OverviewTiles.vue';
import { useOverviewTiles } from './overview/use-overview-tiles';
import RecentScreens from './recent/RecentScreens.vue';

/**
 * The admin home (pages/admin.md, "Dashboard"): the greeting with the one staff Bit and one primary action (the other create
 * actions sit in the "Thêm" menu), one strip of the figures that wait for staff, then the newest changes with this account's
 * shortcuts; the figures past the strip are a short card beside them. The sidebar lists every screen, so this page does not.
 */
const STRIP_SIZE = 4;
const { t } = useI18n();
const session = useSessionStore();
const ACTION_ICONS = {
  problemNew: Plus,
  polygonImport: CloudDownload,
  contestNew: Trophy,
} as const;
const actions = computed(() =>
  QUICK_ACTIONS.filter((id) => canUseAdmin(session.user, ADMIN_SCREENS[id])),
);
const primaryAction = computed(() => actions.value[0]);
const labelOf = (id: (typeof QUICK_ACTIONS)[number]) => t(`admin.shell.dashboard.actions.${id}`);
const moreActions = computed<MenuEntry[]>(() =>
  actions.value.slice(1).map((id) => ({
    label: labelOf(id),
    icon: ACTION_ICONS[id as keyof typeof ACTION_ICONS],
    to: { name: adminRouteName(id) },
  })),
);

const tiles = useOverviewTiles();
const strip = computed(() => tiles.value.slice(0, STRIP_SIZE));
const rest = computed(() => tiles.value.slice(STRIP_SIZE));
</script>

<template>
  <div data-testid="admin-dashboard" class="flex flex-col gap-6">
    <PageHeader
      :title="$t('admin.shell.dashboard.hello', { name: session.user?.username })"
      :lead="$t('admin.shell.dashboard.lead')"
      :overflow="moreActions"
    >
      <template #start><AdminBit placement="greeting" /></template>
      <template v-if="primaryAction" #actions>
        <AppButton tone="primary" :to="{ name: adminRouteName(primaryAction) }">
          <template #icon>
            <component
              :is="ACTION_ICONS[primaryAction as keyof typeof ACTION_ICONS]"
              aria-hidden="true"
              class="size-4"
            />
          </template>
          {{ labelOf(primaryAction) }}
        </AppButton>
      </template>
    </PageHeader>
    <OverviewTiles :tiles="strip" />
    <SplitLayout :aside-first-below-lg="false">
      <RecentChangesCard />
      <RecentScreens />
      <template v-if="rest.length" #aside>
        <Card :title="$t('admin.shell.overview.more')" padding="md">
          <ul class="m-0 flex list-none flex-col p-0">
            <OverviewTile v-for="tile in rest" :key="tile.key" :tile="tile" />
          </ul>
        </Card>
      </template>
    </SplitLayout>
  </div>
</template>
