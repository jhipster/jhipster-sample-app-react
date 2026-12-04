import type { RestUserManagement } from 'app/entities/admin/user-management/user-management.rest.model';

/**
 * The UserManagement entity of the client: the one the REST API sends, its fields optional while it is edited.
 */
export type IUserManagement = Partial<RestUserManagement>;

export const defaultValue: Readonly<IUserManagement> = {
  activated: false,
};
