import type { RestOperation } from 'app/entities/operation/operation.rest.model';

/**
 * The Operation entity of the client: the one the REST API sends, its fields optional while it is edited.
 */
export type IOperation = Partial<RestOperation>;

export const defaultValue: Readonly<IOperation> = {};
