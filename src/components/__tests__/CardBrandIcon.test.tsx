import React from 'react';
import { render } from '@testing-library/react-native';
import { CardBrandIcon } from '../CardBrandIcon';

describe('CardBrandIcon', () => {
  it('shows the VISA wordmark for visa cards', () => {
    const { getByText } = render(<CardBrandIcon brand="visa" />);
    expect(getByText('VISA')).toBeTruthy();
  });

  it('renders without a wordmark for mastercard', () => {
    const { queryByText } = render(<CardBrandIcon brand="mastercard" />);
    expect(queryByText('VISA')).toBeNull();
  });

  it('renders an empty badge for unknown brands', () => {
    const { queryByText } = render(<CardBrandIcon brand="unknown" />);
    expect(queryByText('VISA')).toBeNull();
  });
});
