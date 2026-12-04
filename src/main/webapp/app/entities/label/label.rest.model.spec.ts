import { describe, expectTypeOf, it } from 'vitest';

import type { NewRestLabel, RestLabel } from './label.rest.model';

describe('RestLabel', () => {
  it('should be null only for the fields the database may have no value of', () => {
    expectTypeOf<RestLabel['id']>().not.toBeNullable();
    expectTypeOf<RestLabel['label']>().not.toBeNullable();
  });

  it('should send a new entity with the values the server generates as null', () => {
    expectTypeOf<NewRestLabel['id']>().toEqualTypeOf<null>();
  });
});
