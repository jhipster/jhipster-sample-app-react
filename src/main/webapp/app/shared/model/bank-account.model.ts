import type { RestBankAccount } from 'app/entities/bank-account/bank-account.rest.model';

/**
 * The BankAccount entity of the client: the one the REST API sends, its fields optional while it is edited.
 */
export type IBankAccount = Partial<RestBankAccount>;

export const defaultValue: Readonly<IBankAccount> = {};
