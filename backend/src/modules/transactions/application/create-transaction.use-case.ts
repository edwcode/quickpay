import {
  Inject,
  Injectable,
  UnprocessableEntityException,
} from '@nestjs/common';
import { randomUUID } from 'crypto';
import { PRODUCT_REPOSITORY } from '../../products/domain/product.repository';
import type { ProductRepository } from '../../products/domain/product.repository';
import { PAYMENT_GATEWAY } from '../../payments/domain/payment-gateway.port';
import type { PaymentGateway } from '../../payments/domain/payment-gateway.port';
import { Transaction, TransactionItem } from '../domain/transaction';
import { TRANSACTION_REPOSITORY } from '../domain/transaction.repository';
import type { TransactionRepository } from '../domain/transaction.repository';
import { CreateTransactionDto } from '../infrastructure/dto/create-transaction.dto';
import { calculateIva } from './calculate-tax';
import { generateReference } from './generate-reference';

@Injectable()
export class CreateTransactionUseCase {
  constructor(
    @Inject(PRODUCT_REPOSITORY) private readonly products: ProductRepository,
    @Inject(TRANSACTION_REPOSITORY)
    private readonly transactions: TransactionRepository,
    @Inject(PAYMENT_GATEWAY) private readonly paymentGateway: PaymentGateway,
  ) {}

  async execute(dto: CreateTransactionDto): Promise<Transaction> {
    const items: TransactionItem[] = [];
    let subtotalInCents = 0;
    let currency = 'COP';

    for (const requested of dto.items) {
      const product = await this.products.findById(requested.productId);
      if (!product) {
        throw new UnprocessableEntityException(
          `Product ${requested.productId} does not exist`,
        );
      }
      if (product.stock < requested.quantity) {
        throw new UnprocessableEntityException(
          `Not enough stock for ${product.name}`,
        );
      }
      subtotalInCents += product.priceInCents * requested.quantity;
      currency = product.currency;
      items.push({
        productId: product.id,
        productName: product.name,
        quantity: requested.quantity,
        unitPriceInCents: product.priceInCents,
      });
    }

    const taxInCents = calculateIva(subtotalInCents);
    const amountInCents = subtotalInCents + taxInCents;

    const reference = generateReference();
    const now = new Date();

    let transaction = await this.transactions.create({
      id: randomUUID(),
      reference,
      status: 'PENDING',
      subtotalInCents,
      taxInCents,
      amountInCents,
      currency,
      customerEmail: dto.customerEmail,
      items,
      createdAt: now,
      updatedAt: now,
    });

    const result = await this.paymentGateway.charge({
      reference,
      amountInCents,
      taxInCents,
      currency,
      customerEmail: dto.customerEmail,
      card: dto.card,
    });

    transaction = await this.transactions.update(transaction.id, {
      status: result.status,
      gatewayTransactionId: result.gatewayTransactionId,
      cardBrand: result.cardBrand,
      cardLastFour: result.cardLastFour,
      declineReason: result.declineReason,
      updatedAt: new Date(),
    });

    if (result.status === 'APPROVED') {
      for (const item of items) {
        await this.products.decrementStock(item.productId, item.quantity);
      }
    }

    return transaction;
  }
}
