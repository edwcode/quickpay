import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CreateTransactionDto } from './create-transaction.dto';

const validPayload = {
  items: [{ productId: 'nova-beat', quantity: 1 }],
  customerEmail: 'buyer@example.com',
  card: {
    number: '4242424242424242',
    cvc: '123',
    expMonth: '12',
    expYear: '29',
    holderName: 'Jane Doe',
  },
};

describe('CreateTransactionDto', () => {
  it('accepts a well formed payload', async () => {
    const dto = plainToInstance(CreateTransactionDto, validPayload);
    const errors = await validate(dto);
    expect(errors).toHaveLength(0);
  });

  it('rejects a malformed card number', async () => {
    const dto = plainToInstance(CreateTransactionDto, {
      ...validPayload,
      card: { ...validPayload.card, number: '123' },
    });
    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
  });

  it('rejects an invalid customer email', async () => {
    const dto = plainToInstance(CreateTransactionDto, {
      ...validPayload,
      customerEmail: 'not-an-email',
    });
    const errors = await validate(dto);
    expect(errors.some((error) => error.property === 'customerEmail')).toBe(
      true,
    );
  });

  it('rejects an empty item list', async () => {
    const dto = plainToInstance(CreateTransactionDto, {
      ...validPayload,
      items: [],
    });
    const errors = await validate(dto);
    expect(errors.some((error) => error.property === 'items')).toBe(true);
  });

  it('rejects an item quantity below one', async () => {
    const dto = plainToInstance(CreateTransactionDto, {
      ...validPayload,
      items: [{ productId: 'nova-beat', quantity: 0 }],
    });
    const errors = await validate(dto);
    expect(errors.some((error) => error.property === 'items')).toBe(true);
  });
});
