import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { Transaction } from '../domain/transaction';
import { TRANSACTION_REPOSITORY } from '../domain/transaction.repository';
import type { TransactionRepository } from '../domain/transaction.repository';

@Injectable()
export class TransactionsService {
  constructor(
    @Inject(TRANSACTION_REPOSITORY)
    private readonly transactions: TransactionRepository,
  ) {}

  async findById(id: string): Promise<Transaction> {
    const transaction = await this.transactions.findById(id);
    if (!transaction) {
      throw new NotFoundException(`Transaction ${id} does not exist`);
    }
    return transaction;
  }
}
