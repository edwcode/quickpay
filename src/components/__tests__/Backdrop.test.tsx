import React from 'react';
import { Text } from 'react-native';
import { render } from '@testing-library/react-native';
import { Backdrop } from '../Backdrop';

describe('Backdrop', () => {
  it('renders its children and title when visible', () => {
    const { getByText } = render(
      <Backdrop visible title="Datos de tu tarjeta" onClose={jest.fn()}>
        <Text>contenido</Text>
      </Backdrop>,
    );

    expect(getByText('Datos de tu tarjeta')).toBeTruthy();
    expect(getByText('contenido')).toBeTruthy();
  });

  it('does not throw when rendered as hidden', () => {
    expect(() =>
      render(
        <Backdrop visible={false} title="Datos de tu tarjeta" onClose={jest.fn()}>
          <Text>contenido</Text>
        </Backdrop>,
      ),
    ).not.toThrow();
  });
});
