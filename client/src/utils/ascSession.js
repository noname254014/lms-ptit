/**
 * Tiny ASC session store — the short-lived ASC token lives in memory
 * (module scope) with a sessionStorage mirror so a reload can attempt
 * renewal via the device-key challenge flow. The private key itself is
 * NEVER here — it stays in IndexedDB (utils/ascClient.js).
 */

const STORAGE_KEY = 'lms.asc.session';

let memorySession = null;

export function setAscSession(session) {
  memorySession = session ?? null;
  try {
    if (session) sessionStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    else sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // storage unavailable — memory-only session still works
  }
}

export function getAscSession() {
  if (memorySession) return memorySession;
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    memorySession = raw ? JSON.parse(raw) : null;
  } catch {
    memorySession = null;
  }
  return memorySession;
}

export function clearAscSession() {
  setAscSession(null);
}
