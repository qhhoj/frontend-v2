import type { Schemas } from '../schemas';
import type { QueryOf } from '../typed';

/** backend: notifications/core/dto/notification.response.ts (NotificationResponse) */
export type NotificationItem = Schemas['NotificationResponse'];
export type NotificationListQuery = QueryOf<'/notifications'>;
export type NotificationState = NonNullable<NotificationListQuery['state']>;

/** backend: libs/community NOTIFICATIONS_PAGE_SIZE */
export const NOTIFICATIONS_PAGE_SIZE = 20;
export const NOTIFICATION_STATES = [
  'all',
  'unread',
  'read',
] as const satisfies readonly NotificationState[];
