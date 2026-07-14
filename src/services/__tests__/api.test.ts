import { ApiError, createTransaction, getProducts } from '../api';

function mockFetchOnce(status: number, body: unknown) {
  (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(body),
  });
}

describe('api service', () => {
  beforeEach(() => {
    globalThis.fetch = jest.fn();
  });

  describe('getProducts', () => {
    it('returns the parsed product list on success', async () => {
      mockFetchOnce(200, [{ id: 'nova-beat' }]);
      const products = await getProducts();
      expect(products).toEqual([{ id: 'nova-beat' }]);
    });

    it('throws an ApiError with the backend message on failure', async () => {
      mockFetchOnce(500, { message: 'boom' });
      await expect(getProducts()).rejects.toThrow(new ApiError('boom'));
    });
  });

  describe('createTransaction', () => {
    const payload = {
      items: [{ productId: 'nova-beat', quantity: 1 }],
      customerEmail: 'buyer@example.com',
      card: { number: '4242424242424242', cvc: '123', expMonth: '12', expYear: '29', holderName: 'Jane' },
    };

    it('returns the created transaction on success', async () => {
      mockFetchOnce(201, { id: 'tx-1', status: 'APPROVED' });
      const transaction = await createTransaction(payload);
      expect(transaction).toEqual({ id: 'tx-1', status: 'APPROVED' });
    });

    it('joins validation error arrays into a single message', async () => {
      mockFetchOnce(400, { message: ['card number invalid', 'cvc invalid'] });
      await expect(createTransaction(payload)).rejects.toThrow('card number invalid\ncvc invalid');
    });

    it('falls back to a generic message when the body has none', async () => {
      mockFetchOnce(500, {});
      await expect(createTransaction(payload)).rejects.toThrow('No pudimos procesar el pago');
    });
  });
});
