import { createSeedDatabase } from '../data/seed';
import type { OdeskDatabase } from '../types/odesk';

export const DB_STORAGE_KEY = 'odesk_db_v1';
export const SESSION_STORAGE_KEY = 'odesk_session_v1';

function isValidDatabase(value: unknown): value is OdeskDatabase {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Record<string, unknown>;
  return (
    candidate.version === 1 &&
    Array.isArray(candidate.users) &&
    Array.isArray(candidate.predios) &&
    Array.isArray(candidate.locais) &&
    Array.isArray(candidate.objetos) &&
    Array.isArray(candidate.ocorrencias)
  );
}

export function loadDatabase(): OdeskDatabase {
  try {
    const raw = window.localStorage.getItem(DB_STORAGE_KEY);
    if (!raw) {
      const seed = createSeedDatabase();
      saveDatabase(seed);
      return seed;
    }
    const parsed: unknown = JSON.parse(raw);
    if (!isValidDatabase(parsed)) {
      const seed = createSeedDatabase();
      saveDatabase(seed);
      return seed;
    }
    return parsed;
  } catch {
    const seed = createSeedDatabase();
    saveDatabase(seed);
    return seed;
  }
}

export function saveDatabase(db: OdeskDatabase): void {
  try {
    window.localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(db));
  } catch {
    // Ignora falha silenciosa de quota; a camada chamadora mantém estado em memória.
  }
}

export function resetStoredDatabase(): OdeskDatabase {
  const seed = createSeedDatabase();
  saveDatabase(seed);
  return seed;
}

export function loadSessionUserId(): number | null {
  try {
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = Number(raw);
    return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
  } catch {
    return null;
  }
}

export function saveSessionUserId(userId: number | null): void {
  try {
    if (userId === null) {
      window.localStorage.removeItem(SESSION_STORAGE_KEY);
    } else {
      window.localStorage.setItem(SESSION_STORAGE_KEY, String(userId));
    }
  } catch {
    // noop
  }
}
