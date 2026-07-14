import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { ProductCard } from '../ProductCard';

const product = {
  id: 'nova-beat',
  name: 'Audífonos Nova Beat',
  description: 'Sonido envolvente',
  priceInCents: 1899000,
  currency: 'COP',
  stock: 5,
  imageUrl: 'https://example.com/img.png',
};

describe('ProductCard', () => {
  it('shows an add button when the product is not in the cart yet', () => {
    const onAdd = jest.fn();
    const { getByText } = render(
      <ProductCard product={product} quantityInCart={0} onAdd={onAdd} onRemove={jest.fn()} />,
    );

    fireEvent.press(getByText('Agregar'));
    expect(onAdd).toHaveBeenCalledTimes(1);
  });

  it('shows a stepper once at least one unit is in the cart', () => {
    const { getByText, queryByText } = render(
      <ProductCard product={product} quantityInCart={2} onAdd={jest.fn()} onRemove={jest.fn()} />,
    );

    expect(queryByText('Agregar')).toBeNull();
    expect(getByText('2')).toBeTruthy();
  });

  it('disables the add button once stock runs out', () => {
    const onAdd = jest.fn();
    const outOfStock = { ...product, stock: 0 };
    const { getByText } = render(
      <ProductCard product={outOfStock} quantityInCart={0} onAdd={onAdd} onRemove={jest.fn()} />,
    );

    fireEvent.press(getByText('Agregar'));
    expect(onAdd).not.toHaveBeenCalled();
    expect(getByText('Agotado')).toBeTruthy();
  });
});
