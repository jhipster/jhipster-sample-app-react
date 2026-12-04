import type { RestAuthority } from 'app/entities/admin/authority/authority.rest.model';

/**
 * The Authority entity of the client: the one the REST API sends, its fields optional while it is edited.
 */
export type IAuthority = Partial<RestAuthority>;

export const defaultValue: Readonly<IAuthority> = {};
