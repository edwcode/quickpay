import React from 'react';
import { act, fireEvent, waitFor } from '@testing-library/react-native';
import { getProducts } from '../../services/api';
import { renderWithStore } from '../../testUtils/renderWithStore';
import { HomeScreen } from '../HomeScreen';

jest.mock('../../services/api');

const mockedGetProducts = getProducts as jest.MockedFunction<typeof getProducts>;

const product = {
  id: 'nova-beat',
  name: 'Audífonos Nova Beat',
  description: 'Sonido envolvente',
  priceInCents: 1899000,
  currency: 'COP',
  stock: 5,
  imageUrl: 'https://example.com/img.png',
};

function buildNavigation() {
  return { navigate: jest.fn() } as any;
}

describe('HomeScreen', () => {
  afterEach(() => {
    jest.resetAllMocks();
  });

  it('loads and renders the catalog on mount', async () => {
    mockedGetProducts.mockResolvedValue([product]);
    const navigation = buildNavigation();

    const { getByText } = renderWithStore(
      <HomeScreen navigation={navigation} route={{} as any} />,
    );

    await waitFor(() => expect(getByText('Audífonos Nova Beat')).toBeTruthy());
  });

  it('adds a product to the cart and reveals the checkout bar', async () => {
    mockedGetProducts.mockResolvedValue([product]);
    const navigation = buildNavigation();

    const { getByText, queryByText } = renderWithStore(
      <HomeScreen navigation={navigation} route={{} as any} />,
    );

    await waitFor(() => expect(getByText('Agregar')).toBeTruthy());
    expect(queryByText('Ir a pagar')).toBeNull();

    await act(async () => {
      fireEvent.press(getByText('Agregar'));
    });

    expect(getByText('Ir a pagar')).toBeTruthy();

    await act(async () => {
      fireEvent.press(getByText('Ir a pagar'));
    });
    expect(navigation.navigate).toHaveBeenCalledWith('Checkout');
  });
});
