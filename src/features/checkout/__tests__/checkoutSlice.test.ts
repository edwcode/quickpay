import { configureStore } from '@reduxjs/toolkit';
import { createTransaction } from '../../../services/api';
import checkoutReducer, { resetCheckout, submitPayment } from '../checkoutSlice';
import { CreateTransactionPayload, Transaction } from '../../../types/domain';

jest.mock('../../../services/api');

const mockedCreateTransaction = createTransaction as jest.MockedFunction<typeof createTransaction>;

const payload: CreateTransactionPayload = {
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

const approvedTransaction: Transaction = {
  id: 'tx-1',
  reference: 'nova-1',
  status: 'APPROVED',
  amountInCents: 10000,
  currency: 'COP',
  customerEmail: 'buyer@example.com',
  items: [],
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

function buildTestStore() {
  return configureStore({ reducer: { checkout: checkoutReducer } });
}

describe('checkoutSlice', () => {
  afterEach(() => {
    jest.resetAllMocks();
  });

  it('marks the slice as submitting while the request is in flight', () => {
    mockedCreateTransaction.mockReturnValue(new Promise(() => {}));
    const store = buildTestStore();

    store.dispatch(submitPayment(payload));

    expect(store.getState().checkout.status).toBe('submitting');
  });

  it('stores the transaction on success', async () => {
    mockedCreateTransaction.mockResolvedValue(approvedTransaction);
    const store = buildTestStore();

    await store.dispatch(submitPayment(payload));

    expect(store.getState().checkout).toEqual({
      status: 'succeeded',
      lastTransaction: approvedTransaction,
      error: null,
    });
  });

  it('stores the error message when the request fails', async () => {
    mockedCreateTransaction.mockRejectedValue(new Error('card data incomplete'));
    const store = buildTestStore();

    await store.dispatch(submitPayment(payload));

    const state = store.getState().checkout;
    expect(state.status).toBe('failed');
    expect(state.error).toBe('card data incomplete');
  });

  it('resets the status back to idle', async () => {
    mockedCreateTransaction.mockRejectedValue(new Error('boom'));
    const store = buildTestStore();
    await store.dispatch(submitPayment(payload));

    store.dispatch(resetCheckout());

    expect(store.getState().checkout.status).toBe('idle');
    expect(store.getState().checkout.error).toBeNull();
  });
});
