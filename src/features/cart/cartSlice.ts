import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface CartLine {
  productId: string;
  quantity: number;
}

interface CartState {
  lines: CartLine[];
}

const initialState: CartState = {
  lines: [],
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addOne(state, action: PayloadAction<string>) {
      const line = state.lines.find((item) => item.productId === action.payload);
      if (line) {
        line.quantity += 1;
      } else {
        state.lines.push({ productId: action.payload, quantity: 1 });
      }
    },
    removeOne(state, action: PayloadAction<string>) {
      const line = state.lines.find((item) => item.productId === action.payload);
      if (!line) {
        return;
      }
      line.quantity -= 1;
      if (line.quantity <= 0) {
        state.lines = state.lines.filter((item) => item.productId !== action.payload);
      }
    },
    clearCart(state) {
      state.lines = [];
    },
  },
});

export const { addOne, removeOne, clearCart } = cartSlice.actions;
export default cartSlice.reducer;
