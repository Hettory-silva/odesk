import {
  DB_STORAGE_KEY,
  SESSION_STORAGE_KEY,
  loadDatabase,
  saveDatabase,
  loadSessionUserId,
  saveSessionUserId,
  resetStoredDatabase,
} from './storage';

describe('storage adapter', () => {
  test('carrega seed padrão quando localStorage está vazio', () => {
    const db = loadDatabase();
    expect(db.predios).toHaveLength(3);
    expect(db.users).toHaveLength(5);
    expect(db.ocorrencias).toHaveLength(10);
    expect(window.localStorage.getItem(DB_STORAGE_KEY)).not.toBeNull();
  });

  test('recupera com seed padrão quando JSON em odesk_db_v1 está corrompido', () => {
    window.localStorage.setItem(DB_STORAGE_KEY, '{json-quebrado');
    const db = loadDatabase();
    expect(db.predios).toHaveLength(3);
    expect(db.ocorrencias).toHaveLength(10);
  });

  test('recupera com seed padrão quando schema salvo está incompleto', () => {
    window.localStorage.setItem(DB_STORAGE_KEY, JSON.stringify({ users: 'invalido' }));
    const db = loadDatabase();
    expect(Array.isArray(db.users)).toBe(true);
    expect(db.users).toHaveLength(5);
  });

  test('persiste alterações e restaura via resetStoredDatabase', () => {
    const db = loadDatabase();
    const modified = { ...db, ocorrencias: db.ocorrencias.slice(0, 2) };
    saveDatabase(modified);
    expect(loadDatabase().ocorrencias).toHaveLength(2);

    const reset = resetStoredDatabase();
    expect(reset.ocorrencias).toHaveLength(10);
    expect(loadDatabase().ocorrencias).toHaveLength(10);
  });

  test('persiste e limpa sessão por ID em odesk_session_v1', () => {
    expect(loadSessionUserId()).toBeNull();
    saveSessionUserId(1);
    expect(window.localStorage.getItem(SESSION_STORAGE_KEY)).toBe('1');
    expect(loadSessionUserId()).toBe(1);

    saveSessionUserId(null);
    expect(loadSessionUserId()).toBeNull();
  });
});
