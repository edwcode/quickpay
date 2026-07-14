import AsyncStorage from '@react-native-async-storage/async-storage';
import { configureStore } from '@reduxjs/toolkit';
import {
  FLUSH,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
  REHYDRATE,
  createTransform,
  persistReducer,
  persistStore,
  PersistConfig,
} from 'redux-persist';
import { rootReducer, RootState } from './rootReducer';
import { decrypt, encrypt } from '../utils/secureStorage';

// The checkout slice holds the outcome of past transactions, so it's the
// only branch worth encrypting at rest. Cart/product data is not sensitive.
function buildEncryptedTransform(encryptionKey: string) {
  return createTransform<unknown, string>(
    (inboundState) => encrypt(JSON.stringify(inboundState), encryptionKey),
    (outboundState) => {
      try {
        return JSON.parse(decrypt(outboundState, encryptionKey));
      } catch {
        return undefined;
      }
    },
    { whitelist: ['checkout'] },
  );
}

export function buildStore(encryptionKey: string) {
  const persistConfig: PersistConfig<RootState> = {
    key: 'quickpay-root',
    storage: AsyncStorage,
    whitelist: ['cart', 'checkout'],
    transforms: [buildEncryptedTransform(encryptionKey)],
  };

  const persistedReducer = persistReducer(persistConfig, rootReducer);

  const store = configureStore({
    reducer: persistedReducer,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({
        serializableCheck: {
          ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
        },
      }),
  });

  const persistor = persistStore(store);

  return { store, persistor };
}

export type AppStore = ReturnType<typeof buildStore>['store'];
export type AppDispatch = AppStore['dispatch'];
