import { computed } from 'vue';
import type { Ref } from 'vue';
import { attentionFirst, inOrder, isFullyLoaded } from './overview-tiles';
import type { OverviewTileSpec } from './overview-tiles';

/**
 * Tiles that need attention come first until every figure has loaded. Then the order is fixed, so a
 * poll never moves a tile from under the pointer.
 */
export function useFrozenTileOrder(tiles: Ref<OverviewTileSpec[]>) {
  // Set once, by the first read that finds every figure loaded.
  let frozenKeys: string[] | null = null;
  return computed(() => {
    const current = tiles.value;
    if (!frozenKeys && isFullyLoaded(current)) {
      frozenKeys = attentionFirst(current).map((tile) => tile.key);
    }
    return frozenKeys ? inOrder(current, frozenKeys) : attentionFirst(current);
  });
}
