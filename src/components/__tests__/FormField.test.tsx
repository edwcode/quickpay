import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { FormField } from '../FormField';

describe('FormField', () => {
  it('renders the label and current value', () => {
    const { getByText, getByDisplayValue } = render(
      <FormField label="Correo" value="a@b.com" onChangeText={jest.fn()} />,
    );
    expect(getByText('Correo')).toBeTruthy();
    expect(getByDisplayValue('a@b.com')).toBeTruthy();
  });

  it('calls onChangeText as the user types', () => {
    const onChangeText = jest.fn();
    const { getByTestId } = render(
      <FormField testID="field" label="Correo" value="" onChangeText={onChangeText} />,
    );
    fireEvent.changeText(getByTestId('field'), 'hola');
    expect(onChangeText).toHaveBeenCalledWith('hola');
  });

  it('shows the error message when provided', () => {
    const { getByText } = render(
      <FormField label="Correo" value="" onChangeText={jest.fn()} error="Correo inválido" />,
    );
    expect(getByText('Correo inválido')).toBeTruthy();
  });
});
