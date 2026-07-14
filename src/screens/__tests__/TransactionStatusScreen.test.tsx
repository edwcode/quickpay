import React from 'react';
import { fireEvent } from '@testing-library/react-native';
import { renderWithStore } from '../../testUtils/renderWithStore';
import { TransactionStatusScreen } from '../TransactionStatusScreen';
import { RootState } from '../../app/rootReducer';
import { Transaction } from '../../types/domain';

const approvedTransaction: Transaction = {
  id: 'tx-1',
  reference: 'nova-1783000000-abc123',
  status: 'APPROVED',
  amountInCents: 189900,
  currency: 'COP',
  customerEmail: 'buyer@example.com',
  items: [{ productId: 'nova-beat', productName: 'Audífonos Nova Beat', quantity: 1, unitPriceInCents: 189900 }],
  cardBrand: 'VISA',
  cardLastFour: '4242',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

function buildNavigation() {
  return { dispatch: jest.fn() } as any;
}

describe('TransactionStatusScreen', () => {
  it('renders the approved outcome with transaction details', () => {
    const preloadedState: Partial<RootState> = {
      checkout: { status: 'succeeded', lastTransaction: approvedTransaction, error: null },
    };
    const { getByText } = renderWithStore(
      <TransactionStatusScreen navigation={buildNavigation()} route={{} as any} />,
      preloadedState,
    );

    expect(getByText('¡Pago aprobado!')).toBeTruthy();
    expect(getByText('nova-1783000000-abc123')).toBeTruthy();
  });

  it('renders the declined outcome with the decline reason', () => {
    const preloadedState: Partial<RootState> = {
      checkout: {
        status: 'succeeded',
        lastTransaction: { ...approvedTransaction, status: 'DECLINED', declineReason: 'Fondos insuficientes' },
        error: null,
      },
    };
    const { getByText } = renderWithStore(
      <TransactionStatusScreen navigation={buildNavigation()} route={{} as any} />,
      preloadedState,
    );

    expect(getByText('Pago rechazado')).toBeTruthy();
    expect(getByText('Fondos insuficientes')).toBeTruthy();
  });

  it('resets cart and checkout state and navigates home when going back to the store', () => {
    const navigation = buildNavigation();
    const preloadedState: Partial<RootState> = {
      cart: { lines: [{ productId: 'nova-beat', quantity: 1 }] },
      checkout: { status: 'succeeded', lastTransaction: approvedTransaction, error: null },
    };
    const { getByText, store } = renderWithStore(
      <TransactionStatusScreen navigation={navigation} route={{} as any} />,
      preloadedState,
    );

    fireEvent.press(getByText('Volver a la tienda'));

    expect(store.getState().cart.lines).toEqual([]);
    expect(store.getState().checkout.status).toBe('idle');
    expect(navigation.dispatch).toHaveBeenCalled();
  });
});
