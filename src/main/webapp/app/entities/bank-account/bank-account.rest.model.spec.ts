import { describe, expectTypeOf, it } from 'vitest';

import type { NewRestBankAccount, RestBankAccount } from './bank-account.rest.model';

describe('RestBankAccount', () => {
  it('should be null only for the fields the database may have no value of', () => {
    expectTypeOf<RestBankAccount['id']>().not.toBeNullable();
    expectTypeOf<RestBankAccount['name']>().not.toBeNullable();
    expectTypeOf<RestBankAccount['balance']>().not.toBeNullable();
  });

  it('should send a new entity with the values the server generates as null', () => {
    expectTypeOf<NewRestBankAccount['id']>().toEqualTypeOf<null>();
  });
});
