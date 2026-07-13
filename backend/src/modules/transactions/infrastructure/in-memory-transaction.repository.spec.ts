import { NotFoundException } from '@nestjs/common';
import { InMemoryTransactionRepository } from './in-memory-transaction.repository';
import { Transaction } from '../domain/transaction';

const transaction: Transaction = {
  id: 'tx-1',
  reference: 'nova-1',
  status: 'PENDING',
  amountInCents: 10000,
  currency: 'COP',
  customerEmail: 'buyer@example.com',
  items: [],
  createdAt: new Date(),
  updatedAt: new Date(),
};

describe('InMemoryTransactionRepository', () => {
  it('creates and retrieves a transaction', async () => {
    const repository = new InMemoryTransactionRepository();
    await repository.create(transaction);

    await expect(repository.findById('tx-1')).resolves.toEqual(transaction);
  });

  it('returns null for an unknown transaction', async () => {
    const repository = new InMemoryTransactionRepository();
    await expect(repository.findById('missing')).resolves.toBeNull();
  });

  it('updates an existing transaction', async () => {
    const repository = new InMemoryTransactionRepository();
    await repository.create(transaction);

    const updated = await repository.update('tx-1', { status: 'APPROVED' });

    expect(updated.status).toBe('APPROVED');
  });

  it('throws when updating an unknown transaction', async () => {
    const repository = new InMemoryTransactionRepository();
    await expect(
      repository.update('missing', { status: 'APPROVED' }),
    ).rejects.toThrow(NotFoundException);
  });
});
