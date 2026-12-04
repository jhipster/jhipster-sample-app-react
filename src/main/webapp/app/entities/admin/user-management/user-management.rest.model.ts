import type { RestInstant } from '../../../shared/jhipster/rest.model';

/**
 * The UserManagement entity, as the REST API sends it.
 */
export interface RestUserManagement {
  id: number | null;
  login: string;
  firstName: string | null;
  lastName: string | null;
  email: string;
  activated: boolean | null;
  langKey: string | null;
  imageUrl: string | null;
  createdBy: string | null;
  createdDate: RestInstant | null;
  lastModifiedBy: string | null;
  lastModifiedDate: RestInstant | null;
  authorities: string[] | null;
}

/**
 * A new UserManagement, sent to the REST API with its primary key, which the server does not generate.
 */
export type NewRestUserManagement = RestUserManagement;

/**
 * The fields of a UserManagement a partial update sends, with its primary key.
 */
export type PartialUpdateRestUserManagement = Partial<RestUserManagement> & Pick<RestUserManagement, 'login'>;
