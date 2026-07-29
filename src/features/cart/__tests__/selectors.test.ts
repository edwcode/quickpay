import { RootState } from '../../../app/rootReducer';
import {
  selectCartDetails,
  selectCartItemCount,
  selectCartLines,
  selectCartSubtotalInCents,
  selectCartTaxInCents,
  selectCartTotalInCents,
} from '../selectors';

const product = {
  id: 'nova-beat',
  name: 'Audífonos Nova Beat',
  description: 'desc',
  priceInCents: 10000,
  currency: 'COP',
  stock: 5,
  imageUrl: 'https://example.com/img.png',
};

function buildState(overrides: Partial<RootState> = {}): RootState {
  return {
    products: { items: [product], status: 'succeeded', error: null },
    cart: { lines: [{ productId: 'nova-beat', quantity: 2 }] },
    checkout: { status: 'idle', lastTransaction: null, error: null },
    ...overrides,
  } as RootState;
}

describe('cart selectors', () => {
  it('selectCartLines returns the raw cart lines', () => {
    const state = buildState();
    expect(selectCartLines(state)).toEqual([{ productId: 'nova-beat', quantity: 2 }]);
  });

  it('selectCartDetails joins cart lines with their product', () => {
    const state = buildState();
    expect(selectCartDetails(state)).toEqual([
      { product, quantity: 2, subtotalInCents: 20000 },
    ]);
  });

  it('selectCartDetails skips lines whose product is not loaded yet', () => {
    const state = buildState({
      cart: { lines: [{ productId: 'unknown-product', quantity: 1 }] },
    });
    expect(selectCartDetails(state)).toEqual([]);
  });

  it('selectCartSubtotalInCents sums every line subtotal', () => {
    const state = buildState();
    expect(selectCartSubtotalInCents(state)).toBe(20000);
  });

  it('selectCartTaxInCents applies 19% IVA to the subtotal', () => {
    const state = buildState();
    expect(selectCartTaxInCents(state)).toBe(3800);
  });

  it('selectCartTotalInCents adds the IVA to the subtotal', () => {
    const state = buildState();
    expect(selectCartTotalInCents(state)).toBe(23800);
  });

  it('selectCartItemCount sums quantities across lines', () => {
    const state = buildState({
      cart: {
        lines: [
          { productId: 'nova-beat', quantity: 2 },
          { productId: 'nova-power', quantity: 3 },
        ],
      },
    });
    expect(selectCartItemCount(state)).toBe(5);
  });
});
