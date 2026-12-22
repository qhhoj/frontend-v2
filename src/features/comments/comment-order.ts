import type { Comment } from '@/api/types/comments';

/**
 * A comment with its display number: its stable per-page `number` from the API, else its place
 * (1-based) in this page's time order.
 */
export interface NumberedComment {
  comment: Comment;
  number: number;
}

/**
 * The API sends a page of threads, and the page shows it as one list, oldest first. Ties keep id
 * order, because UUIDv7 ids follow time.
 */
export function flattenInTimeOrder(comments: readonly Comment[]): NumberedComment[] {
  return [...comments]
    .sort(
      (first, second) =>
        Date.parse(first.createdAt) - Date.parse(second.createdAt) ||
        first.id.localeCompare(second.id),
    )
    .map((comment, index) => ({ comment, number: comment.number ?? index + 1 }));
}
