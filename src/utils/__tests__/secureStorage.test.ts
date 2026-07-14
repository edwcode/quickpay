import AsyncStorage from '@react-native-async-storage/async-storage';
import { decrypt, encrypt, getOrCreateEncryptionKey } from '../secureStorage';

describe('encrypt/decrypt', () => {
  it('round trips a plain text value', () => {
    const key = 'test-key';
    const cipherText = encrypt('hello world', key);
    expect(cipherText).not.toBe('hello world');
    expect(decrypt(cipherText, key)).toBe('hello world');
  });

  it('fails to decrypt with the wrong key', () => {
    // CryptoJS either produces garbage bytes or throws on the invalid UTF-8
    // output, depending on the key/ciphertext combination - both count as
    // "failed to recover the original text".
    const cipherText = encrypt('secret payload', 'key-a');
    let result: string | undefined;
    try {
      result = decrypt(cipherText, 'key-b');
    } catch {
      result = undefined;
    }
    expect(result).not.toBe('secret payload');
  });
});

describe('getOrCreateEncryptionKey', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it('creates and persists a key on first use', async () => {
    const key = await getOrCreateEncryptionKey();
    expect(key).toHaveLength(64);
    const stored = await AsyncStorage.getItem('quickpay/persist-encryption-key');
    expect(stored).toBe(key);
  });

  it('reuses the previously generated key', async () => {
    const first = await getOrCreateEncryptionKey();
    const second = await getOrCreateEncryptionKey();
    expect(second).toBe(first);
  });

  it('falls back to a session-only key when AsyncStorage is unavailable', async () => {
    jest.spyOn(AsyncStorage, 'getItem').mockRejectedValueOnce(new Error('native module unavailable'));

    const key = await getOrCreateEncryptionKey();

    expect(key).toHaveLength(64);
  });
});
