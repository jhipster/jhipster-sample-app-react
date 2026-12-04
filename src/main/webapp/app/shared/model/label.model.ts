import type { RestLabel } from 'app/entities/label/label.rest.model';

/**
 * The Label entity of the client: the one the REST API sends, its fields optional while it is edited.
 */
export type ILabel = Partial<RestLabel>;

export const defaultValue: Readonly<ILabel> = {};
