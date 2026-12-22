import type { Schemas } from '../schemas';

/**
 * backend: libs/database tag colours (enum TagColor), shared by contest tags and organization
 * problem tags: a theme token key, `tag-1`..`tag-8`.
 */
export type TagColor = Schemas['TagColor'];
