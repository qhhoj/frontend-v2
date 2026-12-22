import type { Schemas } from '../schemas';

/**
 * `GET /site`: the site settings and the official-mode flags. Everyone gets it, so it never holds
 * secrets.
 */
export type SiteData = Schemas['SiteResponse'];
