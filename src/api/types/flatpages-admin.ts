import type { JsonBodyOf } from '../typed';
import type { Schemas } from '../schemas';

/** One page, with its Markdown and the sanitised HTML the server rendered. */
export type FlatpageAdmin = Schemas['FlatpageAdminResponse'];
/** The body of a create, and the patch of an update. */
export type FlatpageBody = JsonBodyOf<'/admin/site/pages', 'post'>;
/** One entry of the page's history: `create`, `edit` or `delete`. */
export type FlatpageRevision = Schemas['FlatpageRevisionResponse'];
