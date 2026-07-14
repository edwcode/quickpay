import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { createTransaction } from '../../services/api';
import { CreateTransactionPayload, Transaction } from '../../types/domain';

type CheckoutStatus = 'idle' | 'submitting' | 'succeeded' | 'failed';

interface CheckoutState {
  status: CheckoutStatus;
  lastTransaction: Transaction | null;
  error: string | null;
}

const initialState: CheckoutState = {
  status: 'idle',
  lastTransaction: null,
  error: null,
};

export const submitPayment = createAsyncThunk<
  Transaction,
  CreateTransactionPayload,
  { rejectValue: string }
>('checkout/submitPayment', async (payload, { rejectWithValue }) => {
  try {
    return await createTransaction(payload);
  } catch (error) {
    return rejectWithValue(error instanceof Error ? error.message : 'No pudimos procesar el pago');
  }
});

const checkoutSlice = createSlice({
  name: 'checkout',
  initialState,
  reducers: {
    resetCheckout(state) {
      state.status = 'idle';
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(submitPayment.pending, (state) => {
        state.status = 'submitting';
        state.error = null;
      })
      .addCase(submitPayment.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.lastTransaction = action.payload;
      })
      .addCase(submitPayment.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload ?? 'No pudimos procesar el pago';
      });
  },
});

export const { resetCheckout } = checkoutSlice.actions;
export default checkoutSlice.reducer;
