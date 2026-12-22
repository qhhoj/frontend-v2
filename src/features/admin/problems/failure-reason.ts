import { ApiError } from '@/api/client';
import { adminIssueText, failureTextOf, isKnownIssue } from '../ui/admin-errors';

/**
 * Shows the first issue code the SPA has a text for, else the usual failure text. It never shows
 * the backend's English.
 */
export function failureReasonOf(error: unknown): string {
  if (error instanceof ApiError) {
    const known = error.issues.find(isKnownIssue);
    if (known) return adminIssueText(known);
  }
  return failureTextOf(error);
}
