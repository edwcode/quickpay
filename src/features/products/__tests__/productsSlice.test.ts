import { configureStore } from '@reduxjs/toolkit';
import { getProducts } from '../../../services/api';
import productsReducer, { fetchProducts } from '../productsSlice';

jest.mock('../../../services/api');

const mockedGetProducts = getProducts as jest.MockedFunction<typeof getProducts>;

const product = {
  id: 'nova-beat',
  name: 'Audífonos Nova Beat',
  description: 'desc',
  priceInCents: 10000,
  currency: 'COP',
  stock: 5,
  imageUrl: 'https://example.com/img.png',
};

function buildTestStore() {
  return configureStore({ reducer: { products: productsReducer } });
}

describe('productsSlice', () => {
  afterEach(() => {
    jest.resetAllMocks();
  });

  it('starts in the idle state', () => {
    const store = buildTestStore();
    expect(store.getState().products).toEqual({ items: [], status: 'idle', error: null });
  });

  it('marks the slice as succeeded and stores the catalog on success', async () => {
    mockedGetProducts.mockResolvedValue([product]);
    const store = buildTestStore();

    await store.dispatch(fetchProducts());

    expect(store.getState().products).toEqual({
      items: [product],
      status: 'succeeded',
      error: null,
    });
  });

  it('marks the slice as failed when the request throws', async () => {
    mockedGetProducts.mockRejectedValue(new Error('network down'));
    const store = buildTestStore();

    await store.dispatch(fetchProducts());

    const state = store.getState().products;
    expect(state.status).toBe('failed');
    expect(state.error).toBe('network down');
  });
});
