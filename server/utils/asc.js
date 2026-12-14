/**
 * ASC (Anonymous Student Credential) crypto helpers — docs/Math.md §3.2, §25.
 *
 * Rules implemented here:
 *  - Secrets are 256-bit CSPRNG values (`crypto.randomBytes(32)`), never
 *    derived from names/codes/timestamps/Math.random.
 *  - Only HMAC-SHA256(secret, server pepper) is persisted — plaintext
 *    secrets are returned to the instructor exactly once and never logged.
 *  - Nonces are ≥128-bit, single-use, short-lived, bound to
 *    classroom + identity + operation.
 *  - ECDSA P-256 signatures arrive from Web Crypto as IEEE-P1363 raw
 *    r||s (base64url); `node:crypto` verifies them with
 *    `dsaEncoding: 'ieee-p1363'`.
 */

import crypto from 'node:crypto';

import jwt from 'jsonwebtoken';

import { env } from '../config/env.js';

export const ASC_TOKEN_TYPE = 'asc';
export const ASC_TOKEN_TTL = '30m';
export const NONCE_TTL_MS = 2 * 60 * 1000; // 2 minutes
export const CREDENTIAL_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

/**
 * 256-bit secret, grouped for human transcription (XXXX-XXXX-…).
 * Raw is hex so the '-' group separators are unambiguous — base64url
 * raw could itself contain '-', making display→raw recovery impossible.
 */
export function generateSecret() {
  const raw = crypto.randomBytes(32).toString('hex');
  const grouped = raw.replace(/(.{4})(?=.)/g, '$1-');
  return { raw, display: grouped };
}

/**
 * Normalize a learner-entered secret back to the stored raw form:
 * strips whitespace and the '-' group separators. Hex raw contains
 * neither, so this is lossless for both grouped and bare input.
 */
export function normalizeSecretInput(secret) {
  return String(secret ?? '').trim().replace(/[\s-]+/g, '');
}

/** HMAC-SHA256 peppered hash — the only form ever stored. */
export function hashSecret(secret) {
  return crypto
    .createHmac('sha256', env.JWT_ACCESS_SECRET)
    .update(String(secret))
    .digest('base64url');
}

/** Constant-time secret comparison against a stored hash. */
export function verifySecret(secret, storedHash) {
  if (!secret || !storedHash) return false;
  const candidate = Buffer.from(hashSecret(secret), 'utf8');
  const expected = Buffer.from(storedHash, 'utf8');
  if (candidate.length !== expected.length) return false;
  return crypto.timingSafeEqual(candidate, expected);
}

/** 128-bit nonce (16 bytes), base64url. */
export function generateNonce() {
  return crypto.randomBytes(16).toString('base64url');
}

/** Stable fingerprint of a registered JWK public key (SHA-256). */
export function fingerprintJwk(jwk) {
  const canonical = JSON.stringify({
    kty: jwk?.kty,
    crv: jwk?.crv,
    x: jwk?.x,
    y: jwk?.y,
  });
  return crypto.createHash('sha256').update(canonical).digest('base64url');
}

/** Canonical challenge string the browser must sign. */
export function challengeMessage({ classroomId, identityId, nonce }) {
  return `LMS-ASC-V1\n${classroomId}\n${identityId}\n${nonce}`;
}

/**
 * Verify an ECDSA P-256 signature over `message` using the registered
 * JWK. `signature` is base64url IEEE-P1363 (Web Crypto output).
 */
export function verifyDeviceSignature({ jwk, message, signature }) {
  try {
    if (!jwk || jwk.kty !== 'EC' || jwk.crv !== 'P-256') return false;
    const key = crypto.createPublicKey({ key: jwk, format: 'jwk' });
    const sig = Buffer.from(String(signature), 'base64url');
    return crypto.verify(
      'sha256',
      Buffer.from(message, 'utf8'),
      { key, dsaEncoding: 'ieee-p1363' },
      sig,
    );
  } catch {
    return false;
  }
}

/** Short-lived ASC access token bound to one classroom identity. */
export function signAscToken({ identity, classroomId }) {
  return jwt.sign(
    {
      typ: ASC_TOKEN_TYPE,
      sub: identity._id.toString(),
      cid: classroomId.toString(),
      fp: identity.keyFingerprint ?? '',
      tv: 0,
    },
    env.JWT_ACCESS_SECRET,
    { expiresIn: ASC_TOKEN_TTL },
  );
}
