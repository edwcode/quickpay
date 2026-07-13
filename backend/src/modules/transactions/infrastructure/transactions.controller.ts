import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { CreateTransactionUseCase } from '../application/create-transaction.use-case';
import { TransactionsService } from '../application/transactions.service';
import { CreateTransactionDto } from './dto/create-transaction.dto';

@Controller('transactions')
export class TransactionsController {
  constructor(
    private readonly createTransaction: CreateTransactionUseCase,
    private readonly transactions: TransactionsService,
  ) {}

  @Post()
  create(@Body() dto: CreateTransactionDto) {
    return this.createTransaction.execute(dto);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.transactions.findById(id);
  }
}
