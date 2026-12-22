import { computed, defineComponent, h, ref } from 'vue';
import { expect, it } from 'vitest';
import type { Ranking } from '@/api/types/contests';
import type { RankingContext } from '@/lib/ranking-cells';
import { useLocaleStore } from '@/stores/locale.store';
import { rankingRow, signedOut } from '@/test/fixtures';
import { mockApi } from '@/test/mock-api';
import { mountComponent } from '@/test/mount';
import RankingTable from './RankingTable.vue';

const first = rankingRow(1, 'part-1', 'user_01', 50, 0, {});
const second = rankingRow(2, 'part-2', 'user_02', 40, 0, {});
const boardOf = (rows: Ranking['rows']): Ranking => ({ frozen: false, problems: [], rows });

/** The board as the pages mount it: the context follows the language. */
function mountBoard() {
  mockApi({ 'GET /auth/me': signedOut });
  const ranking = ref(boardOf([first, second]));
  const viewerId = ref<string | null>(null);
  const wrapper = mountComponent(
    defineComponent({
      setup() {
        const locale = useLocaleStore();
        const context = computed<RankingContext>(() => ({
          formatName: 'icpc',
          pointsPrecision: 0,
          locale: locale.locale,
          showsTime: true,
        }));
        return () =>
          h(RankingTable, {
            ranking: ranking.value,
            rows: ranking.value.rows,
            context: context.value,
            viewerId: viewerId.value,
          });
      },
    }),
  );
  const rowText = (id: string) => wrapper.get(`[data-row-id="${id}"]`).text();
  return { ranking, viewerId, rowText };
}

it('shows a new score, and moves the rows it overtakes', async () => {
  const { ranking, rowText } = mountBoard();
  ranking.value = boardOf([
    { ...second, rank: 1, score: 77 },
    { ...first, rank: 2 },
  ]);
  await expect.poll(() => rowText('part-2')).toContain('77');
  expect(rowText('part-1')).toMatch(/^2/);
});

it('marks the viewer on rows already shown, in the language they switch to', async () => {
  const { viewerId, rowText } = mountBoard();
  expect(rowText('part-1')).not.toContain('Bạn');
  viewerId.value = first.user.id;
  await expect.poll(() => rowText('part-1')).toContain('Bạn');
  useLocaleStore().toggle();
  await expect.poll(() => rowText('part-1')).toContain('You');
});
