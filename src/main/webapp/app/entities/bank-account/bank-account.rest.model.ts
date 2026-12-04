import type { RestUser } from '../user/user.rest.model';

/**
 * The BankAccount entity, as the REST API sends it.
 */
export interface RestBankAccount {
  id: number;
  name: string;
  balance: number;
  user: Pick<RestUser, 'id' | 'login'> | null;
}

/**
 * A new BankAccount, sent to the REST API without the values the server generates.
 */
export type NewRestBankAccount = Omit<RestBankAccount, 'id'> & { id: null };

/**
 * The fields of a BankAccount a partial update sends, with its primary key.
 */
export type PartialUpdateRestBankAccount = Partial<RestBankAccount> & Pick<RestBankAccount, 'id'>;
