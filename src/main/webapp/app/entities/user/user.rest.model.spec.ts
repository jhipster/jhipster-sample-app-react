import { describe, expectTypeOf, it } from 'vitest';

import type { RestUser } from './user.rest.model';

describe('RestUser', () => {
  it('should be null only for the fields the database may have no value of', () => {
    expectTypeOf<RestUser['id']>().not.toBeNullable();
    expectTypeOf<RestUser['login']>().not.toBeNullable();
  });
});
