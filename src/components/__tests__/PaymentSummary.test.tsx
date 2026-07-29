import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { PaymentSummary } from '../PaymentSummary';

const lines = [
  {
    product: {
      id: 'nova-beat',
      name: 'Audífonos Nova Beat',
      description: 'desc',
      priceInCents: 10000,
      currency: 'COP',
      stock: 5,
      imageUrl: 'https://example.com/img.png',
    },
    quantity: 2,
    subtotalInCents: 20000,
  },
];

describe('PaymentSummary', () => {
  it('requires a valid email before confirming', () => {
    const onConfirm = jest.fn();
    const { getByText, getByTestId } = render(
      <PaymentSummary
        lines={lines}
        subtotalInCents={20000}
        taxInCents={3800}
        totalInCents={23800}
        cardBrand="visa"
        cardLastFour="4242"
        loading={false}
        onConfirm={onConfirm}
      />,
    );

    fireEvent.changeText(getByTestId('customer-email-input'), 'not-an-email');
    fireEvent.press(getByText('Confirmar pago'));

    expect(onConfirm).not.toHaveBeenCalled();
    expect(getByText('Ingresa un correo válido')).toBeTruthy();
  });

  it('confirms with the entered email once it is valid', () => {
    const onConfirm = jest.fn();
    const { getByText, getByTestId } = render(
      <PaymentSummary
        lines={lines}
        subtotalInCents={20000}
        taxInCents={3800}
        totalInCents={23800}
        cardBrand="visa"
        cardLastFour="4242"
        loading={false}
        onConfirm={onConfirm}
      />,
    );

    fireEvent.changeText(getByTestId('customer-email-input'), 'buyer@example.com');
    fireEvent.press(getByText('Confirmar pago'));

    expect(onConfirm).toHaveBeenCalledWith('buyer@example.com');
  });
});
