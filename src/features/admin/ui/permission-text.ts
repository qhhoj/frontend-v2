import { i18n, translate } from '@/i18n';

/** An unknown codename falls back to itself. */
export function needsPermissionText(codename: string): string {
  const key = `admin.permissions.${codename}`;
  const name = i18n.global.te(key) ? translate(key) : codename;
  return translate('admin.form.needsPermission', { permission: name });
}
