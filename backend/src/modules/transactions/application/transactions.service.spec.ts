import { NotFoundException } from '@nestjs/common';
import { TransactionsService } from './transactions.service';
import { TransactionRepository } from '../domain/transaction.repository';
import { Transaction } from '../domain/transaction';

const transaction: Transaction = {
  id: 'tx-1',
  reference: 'nova-1',
  status: 'APPROVED',
  amountInCents: 10000,
  currency: 'COP',
  customerEmail: 'buyer@example.com',
  items: [],
  createdAt: new Date(),
  updatedAt: new Date(),
};

describe('TransactionsService', () => {
  it('returns the transaction when found', async () => {
    const repository: jest.Mocked<TransactionRepository> = {
      create: jest.fn(),
      update: jest.fn(),
      findById: jest.fn().mockResolvedValue(transaction),
    };
    const service = new TransactionsService(repository);

    await expect(service.findById('tx-1')).resolves.toEqual(transaction);
  });

  it('throws NotFoundException when missing', async () => {
    const repository: jest.Mocked<TransactionRepository> = {
      create: jest.fn(),
      update: jest.fn(),
      findById: jest.fn().mockResolvedValue(null),
    };
    const service = new TransactionsService(repository);

    await expect(service.findById('missing')).rejects.toThrow(
      NotFoundException,
    );
  });
});
