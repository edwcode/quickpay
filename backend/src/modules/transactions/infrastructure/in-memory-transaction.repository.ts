import { Injectable, NotFoundException } from '@nestjs/common';
import { Transaction } from '../domain/transaction';
import { TransactionRepository } from '../domain/transaction.repository';

@Injectable()
export class InMemoryTransactionRepository implements TransactionRepository {
  private readonly transactions = new Map<string, Transaction>();

  create(transaction: Transaction): Promise<Transaction> {
    this.transactions.set(transaction.id, transaction);
    return Promise.resolve({ ...transaction });
  }

  update(id: string, patch: Partial<Transaction>): Promise<Transaction> {
    const existing = this.transactions.get(id);
    if (!existing) {
      return Promise.reject(
        new NotFoundException(`Transaction ${id} does not exist`),
      );
    }
    const updated = { ...existing, ...patch };
    this.transactions.set(id, updated);
    return Promise.resolve({ ...updated });
  }

  findById(id: string): Promise<Transaction | null> {
    const transaction = this.transactions.get(id);
    return Promise.resolve(transaction ? { ...transaction } : null);
  }
}
