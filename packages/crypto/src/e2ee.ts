import { ChaCha20Poly1305 } from '@stablelib/chacha20poly1305';
import { randomBytes } from '@stablelib/random';

export type SymmetricKey = Uint8Array; // 32 bytes
export type CipherBundle = { ciphertext: Uint8Array; iv: Uint8Array };

export const randomKey = (): SymmetricKey => new Uint8Array(randomBytes(32));

export const encryptJSON = (obj: unknown, key: SymmetricKey): CipherBundle => {
  const msg = new TextEncoder().encode(JSON.stringify(obj));
  const iv = new Uint8Array(randomBytes(24)); // XChaCha20-Poly1305 nonce
  const aead = new ChaCha20Poly1305(key);
  const ciphertext = aead.seal(iv, msg);
  return { ciphertext, iv };
};

export const decryptJSON = <T = unknown>(bundle: CipherBundle, key: SymmetricKey): T => {
  const aead = new ChaCha20Poly1305(key);
  const plain = aead.open(bundle.iv, bundle.ciphertext);
  if (!plain) throw new Error('Decryption failed');
  return JSON.parse(new TextDecoder().decode(plain)) as T;
};

// AES-GCM fallback using WebCrypto (in case XChaCha20-Poly1305 is not desired)
export const aesGcmEncrypt = async (obj: unknown, key: Uint8Array): Promise<CipherBundle> => {
  const subtle = getSubtle();
  const cryptoKey = await subtle.importKey('raw', key, 'AES-GCM', false, ['encrypt']);
  const iv = randomBytes(12);
  const data = new TextEncoder().encode(JSON.stringify(obj));
  const ct = new Uint8Array(await subtle.encrypt({ name: 'AES-GCM', iv }, cryptoKey, data));
  return { ciphertext: ct, iv };
};

export const aesGcmDecrypt = async <T = unknown>(bundle: CipherBundle, key: Uint8Array): Promise<T> => {
  const subtle = getSubtle();
  const cryptoKey = await subtle.importKey('raw', key, 'AES-GCM', false, ['decrypt']);
  const pt = new Uint8Array(
    await subtle.decrypt({ name: 'AES-GCM', iv: bundle.iv }, cryptoKey, bundle.ciphertext)
  );
  return JSON.parse(new TextDecoder().decode(pt)) as T;
};

const getSubtle = (): SubtleCrypto => {
  if (typeof globalThis !== 'undefined') {
    // @ts-ignore
    if (globalThis.crypto?.subtle) return globalThis.crypto.subtle as SubtleCrypto;
    // Node 20: crypto.webcrypto
    try {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const { webcrypto } = require('crypto');
      return webcrypto.subtle as SubtleCrypto;
    } catch {}
  }
  throw new Error('WebCrypto SubtleCrypto not available');
};


