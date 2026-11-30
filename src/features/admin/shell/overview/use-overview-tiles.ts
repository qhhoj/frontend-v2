import {
  Eye,
  EyeOff,
  Flag,
  Hourglass,
  LifeBuoy,
  MessageSquareWarning,
  Server,
  UserPlus,
} from 'lucide-vue-next';
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { useSubmissionStatsQuery } from '@/features/submissions/submissions.queries';
import { usePermissions } from '@/stores/use-permissions';
import { ADMIN_SCREENS, PROBLEM_EDIT, TICKET_STAFF, adminRouteName } from '../../admin-screens';
import { ORGANIZATION_QUEUE_PERMISSION } from '../../organizations/join-requests.queries';
import { isMakerOf, useAdminCounts, useEditableProblemCounts } from './admin-overview.queries';
import type { OverviewTileSpec } from './overview-tiles';
import { useFrozenTileOrder } from './use-frozen-tile-order';

/** Who sees the queue and judge figures: the staff who can act on judging. */
export const JUDGING_STAFF = ['judge.change_judge', 'judge.rejudge_submission'];
const LABEL = 'admin.shell.overview';
const AWAITING_QUEUE = { scope: 'all', open: '1', awaiting: '1' };
const ABOUT_MINE_QUEUE = { scope: 'all', open: '1', about: 'mine' };

/**
 * The dashboard's figures for this viewer, the ones that need attention first (the order settles once every figure
 * has loaded, see `useFrozenTileOrder`). Each tile links to its filtered list; a figure the viewer cannot act on is left
 * out, and its query never runs.
 */
export function useOverviewTiles() {
  const counts = useAdminCounts();
  const judging = useJudgingTiles();
  const queues = useQueueTiles(counts);
  const maker = useMakerTiles(counts);
  return useFrozenTileOrder(computed(() => [...judging.value, ...queues.value, ...maker.value]));
}

type AdminCounts = ReturnType<typeof useAdminCounts>;

/** The public submission strip's numbers (the queue counts what a signed-out viewer may see). */
function useJudgingTiles() {
  const { t } = useI18n();
  const { can, canAny } = usePermissions();
  const isShown = computed(() => canAny(JUDGING_STAFF));
  const stats = useSubmissionStatsQuery(isShown);
  return computed<OverviewTileSpec[]>(() => {
    if (!isShown.value) return [];
    const data = stats.data.value;
    return [
      {
        key: 'queue',
        icon: Hourglass,
        label: t(`${LABEL}.queue`),
        value: data?.queueLength ?? null,
        detail: t(`${LABEL}.queueDetail`),
        // Staff who can open the admin list see the queued rows there; the others get the public list.
        to: canAny(ADMIN_SCREENS.submissions.permission)
          ? { name: adminRouteName('submissions'), query: { status: 'QU' } }
          : { name: 'submissions' },
        needsAttention: (data?.queueLength ?? 0) > 0,
        linkText: t(`${LABEL}.links.queue`),
      },
      {
        key: 'judges',
        icon: Server,
        label: t(`${LABEL}.judges`),
        value: data ? `${data.judgesOnline}/${data.judgesTotal}` : null,
        detail: t(`${LABEL}.judgesDetail`),
        to: { name: adminRouteName(can('judge.change_judge') ? 'judges' : 'rejudge') },
        needsAttention: data?.judgesOnline === 0,
        tone: data
          ? data.judgesOnline === 0
            ? ('destructive' as const)
            : ('positive' as const)
          : undefined,
        linkText: t(`${LABEL}.links.judges`),
      },
    ];
  });
}

/** What waits for staff: tickets, reported comments, join requests; each where the viewer may answer it. */
function useQueueTiles(counts: AdminCounts) {
  const { t } = useI18n();
  const { can } = usePermissions();
  const waiting = (key: string, icon: OverviewTileSpec['icon'], value: number | null) => ({
    key,
    icon,
    label: t(`${LABEL}.${key}`),
    value,
    detail: t(`${LABEL}.${key}Detail`),
    needsAttention: !!value,
    linkText: t(`${LABEL}.links.${key}`, value ?? 0),
  });
  return computed<OverviewTileSpec[]>(() => [
    ...(can(TICKET_STAFF)
      ? [
          {
            ...waiting('tickets', LifeBuoy, counts.awaitingTickets.value),
            to: { name: adminRouteName('tickets'), query: AWAITING_QUEUE },
          },
        ]
      : []),
    ...(can(ADMIN_SCREENS.commentReports.permission)
      ? [
          {
            ...waiting('reports', Flag, counts.openReports.value),
            to: { name: adminRouteName('commentReports') },
          },
        ]
      : []),
    ...(can(ORGANIZATION_QUEUE_PERMISSION)
      ? [
          {
            ...waiting('requests', UserPlus, counts.pendingRequests.value),
            to: { name: adminRouteName('organizations'), query: { view: 'requests' } },
          },
        ]
      : []),
  ]);
}

type Translate = ReturnType<typeof useI18n>['t'];
/** The plural of the link line needs a number; a failed or loading count shows the tile's generic line anyway. */
const numberOf = (value: number | string | null) => (typeof value === 'number' ? value : 0);

const problemsTile = (
  translate: Translate,
  key: 'unpublished' | 'published',
  value: number | string | null,
): OverviewTileSpec => ({
  key,
  icon: key === 'unpublished' ? EyeOff : Eye,
  label: translate(`${LABEL}.${key}`),
  value,
  detail: translate(`${LABEL}.${key}Detail`),
  to: {
    name: adminRouteName('problems'),
    query: { status: key === 'unpublished' ? 'private' : 'public' },
  },
  linkText: translate(`${LABEL}.links.problems`, numberOf(value)),
  tone: key === 'published' ? 'positive' : undefined,
});

const aboutMineTile = (translate: Translate, value: number | null): OverviewTileSpec => ({
  key: 'aboutMine',
  icon: MessageSquareWarning,
  label: translate(`${LABEL}.aboutMine`),
  value,
  detail: translate(`${LABEL}.aboutMineDetail`),
  to: { name: adminRouteName('tickets'), query: ABOUT_MINE_QUEUE },
  needsAttention: !!value,
  linkText: translate(`${LABEL}.links.tickets`, value ?? 0),
});

/**
 * The maker's figures: the open tickets about their problems and contests, and, for problem editors, the problems they
 * may edit, not yet public and public; each opens that list.
 */
function useMakerTiles(counts: AdminCounts) {
  const { t } = useI18n();
  const { can } = usePermissions();
  const canProblems = () => can(PROBLEM_EDIT);
  const problemCounts = useEditableProblemCounts(canProblems);
  return computed<OverviewTileSpec[]>(() => {
    if (!isMakerOf(can)) return [];
    const aboutMine = aboutMineTile(t, counts.aboutMineTickets.value);
    if (!canProblems()) return [aboutMine];
    return [
      problemsTile(t, 'unpublished', problemCounts.unpublished.value),
      aboutMine,
      problemsTile(t, 'published', problemCounts.published.value),
    ];
  });
}
