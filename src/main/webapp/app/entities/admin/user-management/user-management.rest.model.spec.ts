import { describe, expectTypeOf, it } from 'vitest';

import type { NewRestUserManagement, RestUserManagement } from './user-management.rest.model';

describe('RestUserManagement', () => {
  it('should be null only for the fields the database may have no value of', () => {
    expectTypeOf<RestUserManagement['id']>().toBeNullable();
    expectTypeOf<RestUserManagement['login']>().not.toBeNullable();
    expectTypeOf<RestUserManagement['firstName']>().toBeNullable();
    expectTypeOf<RestUserManagement['lastName']>().toBeNullable();
    expectTypeOf<RestUserManagement['email']>().not.toBeNullable();
    expectTypeOf<RestUserManagement['activated']>().toBeNullable();
    expectTypeOf<RestUserManagement['langKey']>().toBeNullable();
    expectTypeOf<RestUserManagement['imageUrl']>().toBeNullable();
    expectTypeOf<RestUserManagement['createdBy']>().toBeNullable();
    expectTypeOf<RestUserManagement['createdDate']>().toBeNullable();
    expectTypeOf<RestUserManagement['lastModifiedBy']>().toBeNullable();
    expectTypeOf<RestUserManagement['lastModifiedDate']>().toBeNullable();
  });

  it('should send a new entity with the primary key the server does not generate', () => {
    expectTypeOf<NewRestUserManagement>().toEqualTypeOf<RestUserManagement>();
  });
});
