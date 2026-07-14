import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { PrimaryButton } from '../PrimaryButton';

describe('PrimaryButton', () => {
  it('renders the label and responds to taps', () => {
    const onPress = jest.fn();
    const { getByText } = render(<PrimaryButton label="Pagar" onPress={onPress} />);

    fireEvent.press(getByText('Pagar'));

    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('does not fire onPress while disabled', () => {
    const onPress = jest.fn();
    const { getByText } = render(<PrimaryButton label="Pagar" onPress={onPress} disabled />);

    fireEvent.press(getByText('Pagar'));

    expect(onPress).not.toHaveBeenCalled();
  });

  it('shows a spinner instead of the label while loading', () => {
    const { queryByText } = render(<PrimaryButton label="Pagar" onPress={jest.fn()} loading />);
    expect(queryByText('Pagar')).toBeNull();
  });
});
