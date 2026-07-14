import React from 'react';
import { configureStore } from '@reduxjs/toolkit';
import { render } from '@testing-library/react-native';
import { Provider } from 'react-redux';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { rootReducer, RootState } from '../app/rootReducer';

const fullFrameMetrics = {
  frame: { x: 0, y: 0, width: 375, height: 812 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

export function buildTestStore(preloadedState?: Partial<RootState>) {
  return configureStore({
    reducer: rootReducer,
    preloadedState: preloadedState as RootState,
  });
}

export function renderWithStore(
  ui: React.ReactElement,
  preloadedState?: Partial<RootState>,
) {
  const store = buildTestStore(preloadedState);
  const utils = render(
    <SafeAreaProvider initialMetrics={fullFrameMetrics}>
      <Provider store={store}>{ui}</Provider>
    </SafeAreaProvider>,
  );
  return { store, ...utils };
}
