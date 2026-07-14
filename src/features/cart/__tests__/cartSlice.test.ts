import cartReducer, { addOne, clearCart, removeOne } from '../cartSlice';

describe('cartSlice', () => {
  it('adds a new line for a product not yet in the cart', () => {
    const state = cartReducer(undefined, addOne('nova-beat'));
    expect(state.lines).toEqual([{ productId: 'nova-beat', quantity: 1 }]);
  });

  it('increments the quantity for a product already in the cart', () => {
    let state = cartReducer(undefined, addOne('nova-beat'));
    state = cartReducer(state, addOne('nova-beat'));
    expect(state.lines).toEqual([{ productId: 'nova-beat', quantity: 2 }]);
  });

  it('decrements the quantity and removes the line at zero', () => {
    let state = cartReducer(undefined, addOne('nova-beat'));
    state = cartReducer(state, addOne('nova-beat'));
    state = cartReducer(state, removeOne('nova-beat'));
    expect(state.lines).toEqual([{ productId: 'nova-beat', quantity: 1 }]);

    state = cartReducer(state, removeOne('nova-beat'));
    expect(state.lines).toEqual([]);
  });

  it('ignores removeOne for a product not in the cart', () => {
    const state = cartReducer(undefined, removeOne('missing'));
    expect(state.lines).toEqual([]);
  });

  it('clears every line', () => {
    let state = cartReducer(undefined, addOne('nova-beat'));
    state = cartReducer(state, addOne('nova-power'));
    state = cartReducer(state, clearCart());
    expect(state.lines).toEqual([]);
  });
});
