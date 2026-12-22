import { Copy, ExternalLink, Trash2 } from '@lucide/vue';
import type { RouteLocationRaw } from 'vue-router';
import { translate } from '@/i18n';
import type { RowMenuItem } from './AdminRowMenu.vue';

/**
 * The "⋯" menu always lists view, clone and delete in that order, with `extra` before delete. A
 * refused delete stays listed but disabled, with the reason.
 */
export interface StandardRowActions {
  /** The public page. */
  view?: RouteLocationRaw;
  /** Opens the list's clone dialog. */
  clone?: () => void;
  /** Opens the list's delete confirm. */
  remove?: { run: () => void; blockedBy?: string };
  extra?: RowMenuItem[];
}

export function standardRowMenu(actions: StandardRowActions): RowMenuItem[] {
  const items: RowMenuItem[] = [];
  if (actions.view)
    items.push({ label: translate('admin.ui.row.view'), icon: ExternalLink, to: actions.view });
  if (actions.clone)
    items.push({ label: translate('admin.ui.row.clone'), icon: Copy, run: actions.clone });
  items.push(...(actions.extra ?? []));
  if (actions.remove)
    items.push({
      label: translate('admin.ui.row.remove'),
      icon: Trash2,
      danger: true,
      run: actions.remove.run,
      disabled: Boolean(actions.remove.blockedBy),
      hint: actions.remove.blockedBy,
    });
  return items;
}
