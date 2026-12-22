import { createOrganization, updateOrganization } from '@/api/organizations-admin.api';
import { fetchOrganization } from '@/api/organizations.api';
import type { OrganizationBody } from '@/api/organizations-admin.api';
import type { OrganizationDetail } from '@/api/types/organizations';
import { applyListEdit } from '../ui/form/list-edit';
import { useAdminMutation } from '../ui/use-admin-mutation';
import { toOrganizationForm } from './organization-form';
import type { OrganizationForm } from './organization-form';
import type { OrganizationFormState } from './organization-form-state';

/** One write the editor sends: a create with its whole body, or an edit with the fields that changed. */
export type SaveRequest =
  | { kind: 'create'; body: OrganizationBody }
  | {
      kind: 'edit';
      slug: string;
      patch: Partial<OrganizationBody>;
      /** The admins the form was filled with. */
      loadedAdminIds: string[];
      /** The whole form at the time of the save. */
      sent: OrganizationForm;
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
 * `onSaved` runs before the queries refresh. A refresh first would refetch the old slug, and its
 * 404 would replace the editor before the page moves.
 */
export function useOrganizationSave(
  { seed, adoptSaved }: Pick<OrganizationFormState, 'seed' | 'adoptSaved'>,
  onSaved: (saved: OrganizationDetail) => unknown,
) {
  return useAdminMutation({
    mutate: async (request: SaveRequest) => {
      const saved = await sendSave(request);
      // A new slug moves the page, which would ask about text still unsaved: only an editor that stays keeps it.
      if (request.kind === 'edit' && saved.slug === request.slug)
        adoptSaved(toOrganizationForm(saved), request.sent);
      else seed(toOrganizationForm(saved));
      await onSaved(saved);
      return saved;
    },
    invalidates: () => [['organizations']],
  });
}
