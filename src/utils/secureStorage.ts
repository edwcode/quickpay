import AsyncStorage from '@react-native-async-storage/async-storage';
import CryptoJS from 'crypto-js';

const ENCRYPTION_KEY_STORAGE_KEY = 'quickpay/persist-encryption-key';
const STORAGE_TIMEOUT_MS = 4000;

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Storage operation timed out')), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}

function generateKey(): string {
  return CryptoJS.lib.WordArray.random(32).toString();
}

export async function getOrCreateEncryptionKey(): Promise<string> {
  try {
    const existing = await withTimeout(AsyncStorage.getItem(ENCRYPTION_KEY_STORAGE_KEY), STORAGE_TIMEOUT_MS);
    if (existing) {
      return existing;
    }
    const generated = generateKey();
    await withTimeout(AsyncStorage.setItem(ENCRYPTION_KEY_STORAGE_KEY, generated), STORAGE_TIMEOUT_MS);
    return generated;
  } catch (error) {
    // Persisted state is a nice-to-have, not something worth crashing the
    // app over. Fall back to a key that only lives for this session.
    console.warn('Falling back to an in-memory encryption key', error);
    return generateKey();
  }
}

export function encrypt(plainText: string, key: string): string {
  return CryptoJS.AES.encrypt(plainText, key).toString();
}

export function decrypt(cipherText: string, key: string): string {
  const bytes = CryptoJS.AES.decrypt(cipherText, key);
  return bytes.toString(CryptoJS.enc.Utf8);
}
