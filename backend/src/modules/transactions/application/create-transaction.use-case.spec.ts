import { UnprocessableEntityException } from '@nestjs/common';
import { CreateTransactionUseCase } from './create-transaction.use-case';
import { ProductRepository } from '../../products/domain/product.repository';
import { Product } from '../../products/domain/product';
import {
  PaymentGateway,
  ChargeResult,
} from '../../payments/domain/payment-gateway.port';
import { TransactionRepository } from '../domain/transaction.repository';
import { CreateTransactionDto } from '../infrastructure/dto/create-transaction.dto';
import { calculateIva } from './calculate-tax';

const product: Product = {
  id: 'nova-beat',
  name: 'Audífonos Nova Beat',
  description: 'desc',
  priceInCents: 20000,
  currency: 'COP',
  stock: 3,
  imageUrl: 'https://example.com/img.png',
};

const dto: CreateTransactionDto = {
  items: [{ productId: 'nova-beat', quantity: 2 }],
  customerEmail: 'buyer@example.com',
  card: {
    number: '4242424242424242',
    cvc: '123',
    expMonth: '12',
    expYear: '29',
    holderName: 'Jane Doe',
  },
};

function buildProducts(
  overrides: Partial<Product> = {},
): jest.Mocked<ProductRepository> {
  return {
    findAll: jest.fn(),
    findById: jest.fn().mockResolvedValue({ ...product, ...overrides }),
    decrementStock: jest.fn().mockResolvedValue(product),
  };
}

function buildTransactions(): jest.Mocked<TransactionRepository> {
  return {
    create: jest.fn().mockImplementation(async (tx) => tx),
    update: jest
      .fn()
      .mockImplementation(async (id, patch) => ({ id, ...patch })),
    findById: jest.fn(),
  };
}

function buildGateway(result: ChargeResult): jest.Mocked<PaymentGateway> {
  return { charge: jest.fn().mockResolvedValue(result) };
}

describe('CreateTransactionUseCase', () => {
  it('creates a pending transaction, charges the card and marks it APPROVED', async () => {
    const products = buildProducts();
    const transactions = buildTransactions();
    const gateway = buildGateway({
      status: 'APPROVED',
      gatewayTransactionId: 'gateway-1',
      cardBrand: 'VISA',
      cardLastFour: '4242',
    });

    const useCase = new CreateTransactionUseCase(
      products,
      transactions,
      gateway,
    );
    const result = await useCase.execute(dto);

    expect(transactions.create).toHaveBeenCalledWith(
      expect.objectContaining({
        status: 'PENDING',
        subtotalInCents: 40000,
        taxInCents: 7600,
        amountInCents: 47600,
      }),
    );
    expect(gateway.charge).toHaveBeenCalledWith(
      expect.objectContaining({
        amountInCents: 47600,
        taxInCents: 7600,
        currency: 'COP',
      }),
    );
    expect(products.decrementStock).toHaveBeenCalledWith('nova-beat', 2);
    expect(result.status).toBe('APPROVED');
  });

  it('does not touch stock when the charge is DECLINED', async () => {
    const products = buildProducts();
    const transactions = buildTransactions();
    const gateway = buildGateway({
      status: 'DECLINED',
      gatewayTransactionId: 'gateway-2',
      declineReason: 'insufficient funds',
    });

    const useCase = new CreateTransactionUseCase(
      products,
      transactions,
      gateway,
    );
    const result = await useCase.execute(dto);

    expect(products.decrementStock).not.toHaveBeenCalled();
    expect(result.status).toBe('DECLINED');
  });

  it('rejects when the product does not exist', async () => {
    const products = buildProducts();
    products.findById.mockResolvedValue(null);
    const transactions = buildTransactions();
    const gateway = buildGateway({
      status: 'APPROVED',
      gatewayTransactionId: 'gateway-3',
    });

    const useCase = new CreateTransactionUseCase(
      products,
      transactions,
      gateway,
    );

    await expect(useCase.execute(dto)).rejects.toThrow(
      UnprocessableEntityException,
    );
    expect(gateway.charge).not.toHaveBeenCalled();
  });

  it('charges the sum of every item in the cart and updates stock for each', async () => {
    const secondProduct: Product = {
      ...product,
      id: 'nova-power',
      priceInCents: 5000,
      stock: 10,
    };
    const products: jest.Mocked<ProductRepository> = {
      findAll: jest.fn(),
      findById: jest
        .fn()
        .mockImplementation((id: string) =>
          Promise.resolve(id === 'nova-power' ? secondProduct : product),
        ),
      decrementStock: jest.fn().mockResolvedValue(product),
    };
    const transactions = buildTransactions();
    const gateway = buildGateway({
      status: 'APPROVED',
      gatewayTransactionId: 'gateway-multi',
      cardBrand: 'VISA',
      cardLastFour: '4242',
    });

    const useCase = new CreateTransactionUseCase(
      products,
      transactions,
      gateway,
    );
    const multiItemDto: CreateTransactionDto = {
      ...dto,
      items: [
        { productId: 'nova-beat', quantity: 2 },
        { productId: 'nova-power', quantity: 1 },
      ],
    };

    const result = await useCase.execute(multiItemDto);

    const expectedSubtotal = 20000 * 2 + 5000;
    expect(gateway.charge).toHaveBeenCalledWith(
      expect.objectContaining({
        amountInCents: expectedSubtotal + calculateIva(expectedSubtotal),
        taxInCents: calculateIva(expectedSubtotal),
      }),
    );
    expect(products.decrementStock).toHaveBeenCalledWith('nova-beat', 2);
    expect(products.decrementStock).toHaveBeenCalledWith('nova-power', 1);
    expect(result.status).toBe('APPROVED');
  });

  it('rejects when there is not enough stock', async () => {
    const products = buildProducts({ stock: 1 });
    const transactions = buildTransactions();
    const gateway = buildGateway({
      status: 'APPROVED',
      gatewayTransactionId: 'gateway-4',
    });

    const useCase = new CreateTransactionUseCase(
      products,
      transactions,
      gateway,
    );

    await expect(useCase.execute(dto)).rejects.toThrow(
      UnprocessableEntityException,
    );
    expect(gateway.charge).not.toHaveBeenCalled();
  });
});
