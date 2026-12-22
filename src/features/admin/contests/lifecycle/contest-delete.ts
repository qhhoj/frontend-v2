import { translate } from '@/i18n';

/**
 * The backend refuses to delete a visible contest, and an unknown visibility counts as visible. The
 * other refusals come from the server.
 */
export const deleteBlockedBy = (isVisible: boolean | undefined): string | undefined =>
  (isVisible ?? true) ? translate('admin.contestOps.delete.visible') : undefined;
