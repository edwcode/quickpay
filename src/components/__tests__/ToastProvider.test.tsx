import React from 'react';
import { act } from 'react';
import { Button } from 'react-native';
import { fireEvent, render } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ToastProvider, useToast } from '../ToastProvider';

function Trigger() {
  const { showToast } = useToast();
  return <Button title="disparar" onPress={() => showToast('Algo salió mal')} />;
}

describe('ToastProvider', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
  });

  it('throws when useToast is used outside the provider', () => {
    const BrokenComponent = () => {
      useToast();
      return null;
    };
    expect(() => render(<BrokenComponent />)).toThrow(
      'useToast must be used within a ToastProvider',
    );
  });

  it('shows a toast message after showToast is called and hides it afterwards', () => {
    const { getByText, queryByText } = render(
      <SafeAreaProvider
        initialMetrics={{ frame: { x: 0, y: 0, width: 0, height: 0 }, insets: { top: 0, left: 0, right: 0, bottom: 0 } }}
      >
        <ToastProvider>
          <Trigger />
        </ToastProvider>
      </SafeAreaProvider>,
    );

    expect(queryByText('Algo salió mal')).toBeNull();

    act(() => {
      fireEvent.press(getByText('disparar'));
    });

    expect(getByText('Algo salió mal')).toBeTruthy();

    act(() => {
      jest.advanceTimersByTime(3200);
    });

    expect(queryByText('Algo salió mal')).toBeNull();
  });
});
