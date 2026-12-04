import type { RestInstant } from '../../shared/jhipster/rest.model';
import type { RestBankAccount } from '../bank-account/bank-account.rest.model';
import type { RestLabel } from '../label/label.rest.model';

/**
 * The Operation entity, as the REST API sends it.
 */
export interface RestOperation {
  id: number;
  date: RestInstant;
  description: string | null;
  amount: number;
  bankAccount: Pick<RestBankAccount, 'id' | 'name'> | null;
  labels: Pick<RestLabel, 'id' | 'label'>[] | null;
}

/**
 * A new Operation, sent to the REST API without the values the server generates.
 */
export type NewRestOperation = Omit<RestOperation, 'id'> & { id: null };

/**
 * The fields of a Operation a partial update sends, with its primary key.
 */
export type PartialUpdateRestOperation = Partial<RestOperation> & Pick<RestOperation, 'id'>;
