/**
 * ASC client crypto — Web Crypto ECDSA P-256 device key management
 * (docs/Math.md §3.2, §25.2).
 *
 * - Private key is generated NON-EXTRACTABLE and persisted as a
 *   CryptoKey in IndexedDB (`asc-device-key` store, one record per
 *   identity). It never touches localStorage, URLs, or logs.
 * - Only the public JWK + fingerprint leave the browser.
 * - `signChallenge` produces the base64url IEEE-P1363 signature the
 *   server verifies via `crypto.verify(..., dsaEncoding:'ieee-p1363')`.
 * - Browsers without IndexedDB or Web Crypto fall back to an in-memory
 *   key for the session (documented degradation — reload loses it and
 *   the recovery flow applies).
 */

const DB_NAME = 'lms-asc';
const STORE = 'device-keys';
const memoryKeys = new Map(); // identityId -> { privateKey, publicJwk }

const openDb = () =>
  new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') return reject(new Error('no-idb'));
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });

const idbGet = async (key) => {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readonly');
    const req = tx.objectStore(STORE).get(key);
    req.onsuccess = () => resolve(req.result ?? null);
    req.onerror = () => reject(req.error);
  });
};

const idbPut = async (key, value) => {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).put(value, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
};

const idbDelete = async (key) => {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).delete(key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
};

const bufferToBase64Url = (buffer) => {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};

const textEncoder = new TextEncoder();

const pairToRecord = async (pair) => {
  const publicJwk = await crypto.subtle.exportKey('jwk', pair.publicKey);
  return {
    privateKey: pair.privateKey,
    publicKey: pair.publicKey,
    publicJwk: {
      kty: publicJwk.kty,
      crv: publicJwk.crv,
      x: publicJwk.x,
      y: publicJwk.y,
    },
  };
};

/**
 * Generate a fresh non-extractable ECDSA P-256 pair WITHOUT persisting —
 * used by the activation flow where the identity id is not known until
 * the server responds. Persist afterwards via `saveDeviceKey`.
 */
export async function generateDeviceKeyPair() {
  const pair = await crypto.subtle.generateKey(
    { name: 'ECDSA', namedCurve: 'P-256' },
    false,
    ['sign', 'verify'],
  );
  return pairToRecord(pair);
}

/** Persist a generated pair under the now-known identity id. */
export async function saveDeviceKey(identityId, record) {
  memoryKeys.set(identityId, record);
  await idbPut(identityId, record).catch(() => {});
}

/**
 * Create (or load) the device key pair for an identity.
 * Returns `{ publicJwk }` — the private key stays inside the browser.
 */
export async function getOrCreateDeviceKey(identityId) {
  const cached = memoryKeys.get(identityId);
  if (cached) return { publicJwk: cached.publicJwk };

  const stored = await idbGet(identityId).catch(() => null);
  if (stored?.privateKey) {
    memoryKeys.set(identityId, stored);
    return { publicJwk: stored.publicJwk };
  }

  const record = await generateDeviceKeyPair();
  memoryKeys.set(identityId, record);
  await idbPut(identityId, record).catch(() => {});
  return { publicJwk: record.publicJwk };
}

/** Sign the canonical challenge message; returns base64url signature. */
export async function signChallenge(identityId, message) {
  let record = memoryKeys.get(identityId);
  if (!record) {
    const stored = await idbGet(identityId).catch(() => null);
    if (stored?.privateKey) {
      record = stored;
      memoryKeys.set(identityId, stored);
    }
  }
  if (!record?.privateKey) {
    throw new Error('Không tìm thấy khóa thiết bị — hãy kích hoạt lại.');
  }
  const signature = await crypto.subtle.sign(
    { name: 'ECDSA', hash: 'SHA-256' },
    record.privateKey,
    textEncoder.encode(message),
  );
  return bufferToBase64Url(signature);
}

/** Remove the stored device key (recovery/revocation path). */
export async function clearDeviceKey(identityId) {
  memoryKeys.delete(identityId);
  await idbDelete(identityId).catch(() => {});
}

export const ascSupported = () =>
  typeof crypto !== 'undefined' &&
  typeof crypto.subtle !== 'undefined' &&
  typeof indexedDB !== 'undefined';
