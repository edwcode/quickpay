import React from 'react';
import { act, fireEvent, waitFor } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import { createTransaction } from '../../services/api';
import { buildTestStore } from '../../testUtils/renderWithStore';
import { CheckoutScreen } from '../CheckoutScreen';
import { ToastProvider } from '../../components/ToastProvider';
import { render } from '@testing-library/react-native';
import { RootState } from '../../app/rootReducer';

jest.mock('../../services/api');

const mockedCreateTransaction = createTransaction as jest.MockedFunction<typeof createTransaction>;

const product = {
  id: 'nova-beat',
  name: 'Audífonos Nova Beat',
  description: 'desc',
  priceInCents: 10000,
  currency: 'COP',
  stock: 5,
  imageUrl: 'https://example.com/img.png',
};

const preloadedState: Partial<RootState> = {
  products: { items: [product], status: 'succeeded', error: null },
  cart: { lines: [{ productId: 'nova-beat', quantity: 1 }] },
};

function renderCheckout(navigation = { replace: jest.fn(), goBack: jest.fn() } as any) {
  const store = buildTestStore(preloadedState);
  const utils = render(
    <SafeAreaProvider
      initialMetrics={{ frame: { x: 0, y: 0, width: 375, height: 812 }, insets: { top: 0, left: 0, right: 0, bottom: 0 } }}
    >
      <Provider store={store}>
        <ToastProvider>
          <CheckoutScreen navigation={navigation} route={{} as any} />
        </ToastProvider>
      </Provider>
    </SafeAreaProvider>,
  );
  return { store, navigation, ...utils };
}

function fillValidCard(getByTestId: ReturnType<typeof renderCheckout>['getByTestId']) {
  fireEvent.changeText(getByTestId('card-number-input'), '4242424242424242');
  fireEvent.changeText(getByTestId('card-holder-input'), 'Jane Doe');
  fireEvent.changeText(getByTestId('card-expiry-month-input'), '12');
  fireEvent.changeText(getByTestId('card-expiry-year-input'), '29');
  fireEvent.changeText(getByTestId('card-cvc-input'), '123');
}

describe('CheckoutScreen', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    act(() => {
      jest.runOnlyPendingTimers();
    });
    jest.useRealTimers();
    jest.resetAllMocks();
  });

  it('walks through the card form and payment summary to a successful charge', async () => {
    mockedCreateTransaction.mockResolvedValue({
      id: 'tx-1',
      reference: 'nova-1',
      status: 'APPROVED',
      amountInCents: 10000,
      currency: 'COP',
      customerEmail: 'buyer@example.com',
      items: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    const { getByText, getByTestId, navigation } = renderCheckout();

    fireEvent.press(getByText('Pagar con tarjeta de crédito'));
    fillValidCard(getByTestId);
    fireEvent.press(getByText('Continuar'));

    fireEvent.changeText(getByTestId('customer-email-input'), 'buyer@example.com');

    await act(async () => {
      fireEvent.press(getByText('Confirmar pago'));
    });

    await waitFor(() => expect(navigation.replace).toHaveBeenCalledWith('TransactionStatus'));
    expect(mockedCreateTransaction).toHaveBeenCalledWith({
      items: [{ productId: 'nova-beat', quantity: 1 }],
      customerEmail: 'buyer@example.com',
      card: {
        number: '4242424242424242',
        cvc: '123',
        expMonth: '12',
        expYear: '29',
        holderName: 'Jane Doe',
      },
    });
  });

  it('shows a toast and stays on checkout when the backend rejects the payment', async () => {
    mockedCreateTransaction.mockRejectedValue(new Error('card data incomplete'));

    const { getByText, getByTestId, navigation } = renderCheckout();

    fireEvent.press(getByText('Pagar con tarjeta de crédito'));
    fillValidCard(getByTestId);
    fireEvent.press(getByText('Continuar'));
    fireEvent.changeText(getByTestId('customer-email-input'), 'buyer@example.com');

    await act(async () => {
      fireEvent.press(getByText('Confirmar pago'));
    });

    await waitFor(() => expect(getByText('card data incomplete')).toBeTruthy());
    expect(navigation.replace).not.toHaveBeenCalled();
  });

  it('lets the shopper go back to the store without paying', () => {
    const { getByText, navigation } = renderCheckout();

    fireEvent.press(getByText('‹ Seguir comprando'));

    expect(navigation.goBack).toHaveBeenCalledTimes(1);
  });
});
