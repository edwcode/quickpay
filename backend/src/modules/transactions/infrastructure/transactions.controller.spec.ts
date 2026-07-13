import { TransactionsController } from './transactions.controller';
import { CreateTransactionUseCase } from '../application/create-transaction.use-case';
import { TransactionsService } from '../application/transactions.service';
import { CreateTransactionDto } from './dto/create-transaction.dto';

describe('TransactionsController', () => {
  it('delegates creation to the use case', () => {
    const createTransaction = {
      execute: jest.fn().mockReturnValue('created'),
    } as unknown as CreateTransactionUseCase;
    const transactionsService = {} as TransactionsService;
    const controller = new TransactionsController(
      createTransaction,
      transactionsService,
    );

    const dto = {} as CreateTransactionDto;
    expect(controller.create(dto)).toBe('created');
    expect(createTransaction.execute).toHaveBeenCalledWith(dto);
  });

  it('delegates lookup to the transactions service', () => {
    const createTransaction = {} as CreateTransactionUseCase;
    const transactionsService = {
      findById: jest.fn().mockReturnValue('found'),
    } as unknown as TransactionsService;
    const controller = new TransactionsController(
      createTransaction,
      transactionsService,
    );

    expect(controller.findOne('tx-1')).toBe('found');
    expect(transactionsService.findById).toHaveBeenCalledWith('tx-1');
  });
});
