import { getEnv } from '@asterisk/shared';

const encoder = new TextEncoder();

export const hashUrl = async (url: string): Promise<string> => {
  const { APP_URL_HASH_SALT = '' } = getEnv();
  const subtle = getSubtle();
  const data = encoder.encode(`${APP_URL_HASH_SALT}|${normalizeUrl(url)}`);
  const digest = await subtle.digest('SHA-256', data);
  return toHex(new Uint8Array(digest));
};

const normalizeUrl = (input: string): string => {
  try {
    const u = new URL(input);
    u.hash = '';
    return u.toString();
  } catch {
    return input;
  }
};

const toHex = (u8: Uint8Array): string => Array.from(u8).map((b) => b.toString(16).padStart(2, '0')).join('');

const getSubtle = (): SubtleCrypto => {
  if (typeof globalThis !== 'undefined') {
    // @ts-ignore
    if (globalThis.crypto?.subtle) return globalThis.crypto.subtle as SubtleCrypto;
    try {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const { webcrypto } = require('crypto');
      return webcrypto.subtle as SubtleCrypto;
    } catch {}
  }
  throw new Error('WebCrypto SubtleCrypto not available');
};


