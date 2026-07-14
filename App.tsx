import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StatusBar, StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ToastProvider } from './src/components/ToastProvider';
import { RootNavigator } from './src/navigation/RootNavigator';
import { AppStore, buildStore } from './src/app/store';
import { getOrCreateEncryptionKey } from './src/utils/secureStorage';
import { colors } from './src/theme';

type Persistor = ReturnType<typeof buildStore>['persistor'];

function App() {
  const [instance, setInstance] = useState<{ store: AppStore; persistor: Persistor } | null>(null);

  useEffect(() => {
    let cancelled = false;
    getOrCreateEncryptionKey().then((key) => {
      if (!cancelled) {
        setInstance(buildStore(key));
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!instance) {
    return (
      <View style={styles.bootLoader}>
        <StatusBar barStyle="light-content" />
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={styles.flex}>
      <SafeAreaProvider>
        <Provider store={instance.store}>
          <PersistGate loading={null} persistor={instance.persistor}>
            <ToastProvider>
              <StatusBar barStyle="light-content" backgroundColor={colors.background} />
              <RootNavigator />
            </ToastProvider>
          </PersistGate>
        </Provider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  bootLoader: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
});

export default App;
