/** What a post's list card shows, derived from the backend-sanitized `summaryHtml`: a plain-text excerpt. */
import { htmlExcerpt } from '@/lib/html-excerpt';

const EXCERPT_LENGTH = 220;

/** Plain text of the summary's prose: no tags, no headings, no code, whitespace collapsed, cut at a word. */
export const summaryExcerpt = (html: string): string => htmlExcerpt(html, EXCERPT_LENGTH);
