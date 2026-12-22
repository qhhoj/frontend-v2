import type { DataExportStatus } from '@/api/types/account';
import { serverNow } from '@/lib/server-clock';

export type ExportFile =
  | { kind: 'none' }
  | { kind: 'expired' }
  | { kind: 'preparing'; requestedAt: string | null }
  | { kind: 'ready'; size: number; readyAt: string; expiresAt: string };

/** What the viewer has: nothing yet, a file that was swept after 7 days, a running job, or a file to download. */
export function exportFileOf(status: DataExportStatus): ExportFile {
  if (status.state === 'preparing') return { kind: 'preparing', requestedAt: status.preparedAt };
  if (status.state === 'ready' && status.readyAt && status.expiresAt)
    return {
      kind: 'ready',
      size: status.size ?? 0,
      readyAt: status.readyAt,
      expiresAt: status.expiresAt,
    };
  return { kind: status.preparedAt ? 'expired' : 'none' };
}

export type RequestRule =
  | { kind: 'allowed' }
  | { kind: 'preparing' }
  | { kind: 'wait'; until: string }
  | { kind: 'dailyLimit' };

/** Why a request is not possible now. The backend only says `canPrepare` and the once-a-day time (Decision 11). */
export function requestRuleOf(status: DataExportStatus): RequestRule {
  if (status.canPrepare) return { kind: 'allowed' };
  if (status.state === 'preparing') return { kind: 'preparing' };
  if (status.nextPrepareAt) return { kind: 'wait', until: status.nextPrepareAt };
  return { kind: 'dailyLimit' };
}

const MINUTE_MS = 60_000;
const DAY_MS = 86_400_000;

/** Rounded up, so a wait never reads "0 minutes" while it lasts; never negative. */
export function timeLeft(until: string, now: number): { hours: number; minutes: number } {
  const minutes = Math.max(0, Math.ceil((Date.parse(until) - now) / MINUTE_MS));
  return { hours: Math.floor(minutes / 60), minutes: minutes % 60 };
}

export const daysLeft = (until: string, now: number) =>
  Math.max(0, Math.ceil((Date.parse(until) - now) / DAY_MS));

const DATA_EXPORT_POLL_MS = 5000;
/** When to ask again: often while the job runs, and once the wait for the next request ends. */
export function pollInterval(status: DataExportStatus | undefined): number | false {
  if (status?.state === 'preparing') return DATA_EXPORT_POLL_MS;
  if (!status?.nextPrepareAt) return false;
  return Math.max(DATA_EXPORT_POLL_MS, Date.parse(status.nextPrepareAt) - serverNow());
}
