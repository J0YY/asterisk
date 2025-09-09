import { randomBytes } from '@stablelib/random';
import { ed25519 } from '@noble/curves/ed25519';
import { x25519 } from '@noble/curves/ed25519';

export type DeviceKeypair = {
  ed25519: { publicKey: Uint8Array; privateKey: Uint8Array };
  x25519: { publicKey: Uint8Array; privateKey: Uint8Array };
};

/**
 * Generate a device keypair:
 * - Ed25519 for signatures
 * - X25519 for ECDH
 */
export const generateDeviceKeypair = (): DeviceKeypair => {
  const edPrivate = ed25519.utils.randomPrivateKey();
  const edPublic = ed25519.getPublicKey(edPrivate);

  // Derive x25519 keys from random seed; not from ed25519 to avoid key reuse pitfalls
  const xPrivate = randomBytes(32);
  const xPublic = x25519.getPublicKey(xPrivate);

  return {
    ed25519: { publicKey: edPublic, privateKey: edPrivate },
    x25519: { publicKey: xPublic, privateKey: xPrivate }
  };
};

export const exportKeypair = (kp: DeviceKeypair): string => {
  const toB64 = (u8: Uint8Array) => Buffer.from(u8).toString('base64');
  return JSON.stringify({
    ed25519: { publicKey: toB64(kp.ed25519.publicKey), privateKey: toB64(kp.ed25519.privateKey) },
    x25519: { publicKey: toB64(kp.x25519.publicKey), privateKey: toB64(kp.x25519.privateKey) }
  });
};

export const importKeypair = (serialized: string): DeviceKeypair => {
  const fromB64 = (b64: string) => new Uint8Array(Buffer.from(b64, 'base64'));
  const obj = JSON.parse(serialized);
  return {
    ed25519: { publicKey: fromB64(obj.ed25519.publicKey), privateKey: fromB64(obj.ed25519.privateKey) },
    x25519: { publicKey: fromB64(obj.x25519.publicKey), privateKey: fromB64(obj.x25519.privateKey) }
  };
};

export const deriveSharedKey = (myPrivateKey: Uint8Array, peerPublicKey: Uint8Array): Uint8Array => {
  return x25519.getSharedSecret(myPrivateKey, peerPublicKey);
};


