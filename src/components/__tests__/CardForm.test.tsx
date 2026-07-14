import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { CardForm } from '../CardForm';

describe('CardForm', () => {
  it('submits the parsed card values when everything is valid', () => {
    const onSubmit = jest.fn();
    const { getByTestId, getByText } = render(<CardForm onSubmit={onSubmit} />);

    fireEvent.changeText(getByTestId('card-number-input'), '4242424242424242');
    fireEvent.changeText(getByTestId('card-holder-input'), 'Jane Doe');
    fireEvent.changeText(getByTestId('card-expiry-month-input'), '12');
    fireEvent.changeText(getByTestId('card-expiry-year-input'), '29');
    fireEvent.changeText(getByTestId('card-cvc-input'), '123');

    fireEvent.press(getByText('Continuar'));

    expect(onSubmit).toHaveBeenCalledWith({
      number: '4242424242424242',
      cvc: '123',
      expMonth: '12',
      expYear: '29',
      holderName: 'Jane Doe',
    });
  });

  it('blocks submission and shows errors for an incomplete form', () => {
    const onSubmit = jest.fn();
    const { getByText } = render(<CardForm onSubmit={onSubmit} />);

    fireEvent.press(getByText('Continuar'));

    expect(onSubmit).not.toHaveBeenCalled();
    expect(getByText('Ingresa un número de tarjeta válido')).toBeTruthy();
  });
});
