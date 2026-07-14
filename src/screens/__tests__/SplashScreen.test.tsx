import React from 'react';
import { render } from '@testing-library/react-native';
import { SplashScreen } from '../SplashScreen';

describe('SplashScreen', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
  });

  it('navigates to Home after the minimum display time', () => {
    const replace = jest.fn();
    const navigation = { replace } as any;

    render(<SplashScreen navigation={navigation} route={{} as any} />);

    expect(replace).not.toHaveBeenCalled();

    jest.advanceTimersByTime(1200);

    expect(replace).toHaveBeenCalledWith('Home');
  });
});
