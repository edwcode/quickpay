import { Module } from '@nestjs/common';
import { ProductsModule } from '../products/products.module';
import { PaymentsModule } from '../payments/payments.module';
import { TransactionsController } from './infrastructure/transactions.controller';
import { InMemoryTransactionRepository } from './infrastructure/in-memory-transaction.repository';
import { TRANSACTION_REPOSITORY } from './domain/transaction.repository';
import { CreateTransactionUseCase } from './application/create-transaction.use-case';
import { TransactionsService } from './application/transactions.service';

@Module({
  imports: [ProductsModule, PaymentsModule],
  controllers: [TransactionsController],
  providers: [
    CreateTransactionUseCase,
    TransactionsService,
    {
      provide: TRANSACTION_REPOSITORY,
      useClass: InMemoryTransactionRepository,
    },
  ],
})
export class TransactionsModule {}
