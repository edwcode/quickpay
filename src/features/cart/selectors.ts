import { createSelector } from '@reduxjs/toolkit';
import { RootState } from '../../app/rootReducer';
import { Product } from '../../types/domain';

export interface CartLineWithProduct {
  product: Product;
  quantity: number;
  subtotalInCents: number;
}

export function selectCartLines(state: RootState) {
  return state.cart.lines;
}

function selectProducts(state: RootState) {
  return state.products.items;
}

export const selectCartDetails = createSelector(
  [selectCartLines, selectProducts],
  (lines, products): CartLineWithProduct[] =>
    lines
      .map((line) => {
        const product = products.find((item) => item.id === line.productId);
        if (!product) {
          return null;
        }
        return {
          product,
          quantity: line.quantity,
          subtotalInCents: product.priceInCents * line.quantity,
        };
      })
      .filter((line): line is CartLineWithProduct => line !== null),
);

export const TAX_RATE = 0.19;

export const selectCartSubtotalInCents = createSelector([selectCartDetails], (lines) =>
  lines.reduce((total, line) => total + line.subtotalInCents, 0),
);

export const selectCartTaxInCents = createSelector([selectCartSubtotalInCents], (subtotalInCents) =>
  Math.round(subtotalInCents * TAX_RATE),
);

export const selectCartTotalInCents = createSelector(
  [selectCartSubtotalInCents, selectCartTaxInCents],
  (subtotalInCents, taxInCents) => subtotalInCents + taxInCents,
);

export function selectCartItemCount(state: RootState): number {
  return state.cart.lines.reduce((total, line) => total + line.quantity, 0);
}
