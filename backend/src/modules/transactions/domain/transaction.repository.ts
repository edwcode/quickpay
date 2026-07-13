import { Transaction } from './transaction';

export const TRANSACTION_REPOSITORY = Symbol('TRANSACTION_REPOSITORY');

export interface TransactionRepository {
  create(transaction: Transaction): Promise<Transaction>;
  update(id: string, patch: Partial<Transaction>): Promise<Transaction>;
  findById(id: string): Promise<Transaction | null>;
}
