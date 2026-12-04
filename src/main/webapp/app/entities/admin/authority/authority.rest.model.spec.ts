import { describe, expectTypeOf, it } from 'vitest';

import type { NewRestAuthority, RestAuthority } from './authority.rest.model';

describe('RestAuthority', () => {
  it('should be null only for the fields the database may have no value of', () => {
    expectTypeOf<RestAuthority['name']>().not.toBeNullable();
  });

  it('should send a new entity with the primary key the server does not generate', () => {
    expectTypeOf<NewRestAuthority>().toEqualTypeOf<RestAuthority>();
  });
});
