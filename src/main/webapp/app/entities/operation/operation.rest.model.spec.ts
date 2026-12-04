import { describe, expectTypeOf, it } from 'vitest';

import type { NewRestOperation, RestOperation } from './operation.rest.model';

describe('RestOperation', () => {
  it('should be null only for the fields the database may have no value of', () => {
    expectTypeOf<RestOperation['id']>().not.toBeNullable();
    expectTypeOf<RestOperation['date']>().not.toBeNullable();
    expectTypeOf<RestOperation['description']>().toBeNullable();
    expectTypeOf<RestOperation['amount']>().not.toBeNullable();
  });

  it('should send a new entity with the values the server generates as null', () => {
    expectTypeOf<NewRestOperation['id']>().toEqualTypeOf<null>();
  });
});
