import { useQueryClient } from '@tanstack/vue-query';
import { createOrganization, updateOrganization } from '@/api/organizations-admin.api';
import { fetchOrganization } from '@/api/organizations.api';
import type { OrganizationBody } from '@/api/organizations-admin.api';
import type { OrganizationDetail } from '@/api/types/organizations';
import { applyListEdit } from '../ui/form/list-edit';
import { toOrganizationForm } from './organization-form';
import type { OrganizationForm } from './organization-form';
import { useOrganizationWrite } from './organization-write';

/** One write the editor sends: a create with its whole body, or an edit with the fields that changed. */
export type SaveRequest =
  | { kind: 'create'; body: OrganizationBody }
  | {
      kind: 'edit';
      slug: string;
      patch: Partial<OrganizationBody>;
      /** The admins the form was filled with. */
      loadedAdminIds: string[];
    };

/** The API replaces the whole admin list, so the edit is applied to the list as it is now. */
async function sendSave(request: SaveRequest): Promise<OrganizationDetail> {
  if (request.kind === 'create') return createOrganization(request.body);
  const { slug, patch, loadedAdminIds } = request;
  if (!patch.adminIds) return updateOrganization(slug, patch);
  const stored = (await fetchOrganization(slug)).admins.map((admin) => admin.id);
  const adminIds = applyListEdit(loadedAdminIds, patch.adminIds, stored);
  return updateOrganization(slug, { ...patch, adminIds });
}

/**
 * The write of the editor. A saved organization becomes the new baseline and is handed to `onSaved` (the page moves to a
 * new slug) BEFORE every `['organizations', …]` query is refreshed: refreshing first would refetch the old slug, whose 404
 * replaces the page (and the editor) before it could move.
 */
export function useOrganizationSave(
  seed: (next: OrganizationForm) => void,
  onSaved: (saved: OrganizationDetail) => unknown,
) {
  const queryClient = useQueryClient();
  return useOrganizationWrite<SaveRequest, OrganizationDetail>({
    mutate: sendSave,
    onDone: async (saved) => {
      seed(toOrganizationForm(saved));
      await onSaved(saved);
      await queryClient.invalidateQueries({ queryKey: ['organizations'] });
    },
  });
}
