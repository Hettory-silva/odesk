import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import type {
  ActionResult,
  Local,
  Objeto,
  Ocorrencia,
  OdeskDatabase,
  Predio,
  User,
  UserRole,
} from '../types/odesk';
import {
  addTicketComment,
  authenticateUser,
  createLocal,
  createObjeto,
  createPredio,
  createTicket,
  createUser,
  deleteLocal,
  deleteObjeto,
  deletePredio,
  deleteTicket,
  deleteUser,
  updateLocal,
  updateObjeto,
  updatePredio,
  updateTicket,
  updateUser,
} from '../store/domain';
import type {
  CreateTicketInput,
  CreateUserInput,
  UpdateTicketPatch,
  UpdateUserPatch,
} from '../store/domain';
import {
  loadDatabase,
  loadSessionUserId,
  resetStoredDatabase,
  saveDatabase,
  saveSessionUserId,
} from '../store/storage';

export interface ToastItem {
  id: string;
  message: string;
  tone: 'success' | 'error' | 'info';
}

interface OdeskContextValue {
  db: OdeskDatabase;
  currentUser: User | null;
  toasts: ToastItem[];
  dismissToast: (id: string) => void;
  pushToast: (message: string, tone?: ToastItem['tone']) => void;
  login: (email: string, senha: string) => ActionResult<User>;
  loginDemoByRole: (role: UserRole) => ActionResult<User>;
  logout: () => void;
  resetDemoData: () => void;
  createTicket: (input: CreateTicketInput) => ActionResult<Ocorrencia>;
  updateTicket: (ticketId: number, patch: UpdateTicketPatch) => ActionResult<Ocorrencia>;
  deleteTicket: (ticketId: number) => ActionResult<void>;
  addComment: (ticketId: number, texto: string) => ActionResult<Ocorrencia>;
  createUser: (input: CreateUserInput) => ActionResult<User>;
  updateUser: (userId: number, patch: UpdateUserPatch) => ActionResult<User>;
  deleteUser: (userId: number) => ActionResult<void>;
  createPredio: (nome: string) => ActionResult<Predio>;
  updatePredio: (predioId: number, nome: string) => ActionResult<Predio>;
  deletePredio: (predioId: number) => ActionResult<void>;
  createLocal: (input: { nome: string; predioId: number; responsavelId: number }) => ActionResult<Local>;
  updateLocal: (localId: number, patch: { nome: string; predioId: number; responsavelId: number }) => ActionResult<Local>;
  deleteLocal: (localId: number) => ActionResult<void>;
  createObjeto: (input: { nome: string; localId: number }) => ActionResult<Objeto>;
  updateObjeto: (objetoId: number, patch: { nome: string; localId: number }) => ActionResult<Objeto>;
  deleteObjeto: (objetoId: number) => ActionResult<void>;
}

const OdeskContext = createContext<OdeskContextValue | null>(null);

export function OdeskProvider({ children }: { children: ReactNode }) {
  const [db, setDb] = useState<OdeskDatabase>(() => loadDatabase());
  const [sessionUserId, setSessionUserId] = useState<number | null>(() => loadSessionUserId());
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const currentUser = useMemo(
    () => (sessionUserId ? db.users.find((u) => u.id === sessionUserId) ?? null : null),
    [db.users, sessionUserId]
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const pushToast = useCallback((message: string, tone: ToastItem['tone'] = 'info') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4000);
  }, []);

  const commitDb = useCallback((nextDb: OdeskDatabase) => {
    saveDatabase(nextDb);
    setDb(nextDb);
  }, []);

  const login = useCallback(
    (email: string, senha: string): ActionResult<User> => {
      const result = authenticateUser(db, email, senha);
      if (result.ok) {
        saveSessionUserId(result.data.id);
        setSessionUserId(result.data.id);
      }
      return result;
    },
    [db]
  );

  const loginDemoByRole = useCallback(
    (role: UserRole): ActionResult<User> => {
      const candidate =
        role === 8
          ? db.users.find((u) => u.email === 'responsavel@etec.sp.gov.br') ??
            db.users.find((u) => u.nivel === 8)
          : db.users.find((u) => u.nivel === role);
      if (!candidate) {
        return { ok: false, error: 'Nenhuma conta disponível para este perfil.' };
      }
      saveSessionUserId(candidate.id);
      setSessionUserId(candidate.id);
      return { ok: true, data: candidate };
    },
    [db.users]
  );

  const logout = useCallback(() => {
    saveSessionUserId(null);
    setSessionUserId(null);
  }, []);

  const resetDemoData = useCallback(() => {
    const seed = resetStoredDatabase();
    setDb(seed);
    if (sessionUserId && !seed.users.some((u) => u.id === sessionUserId)) {
      const fallback = seed.users[0]?.id ?? null;
      saveSessionUserId(fallback);
      setSessionUserId(fallback);
    }
    pushToast('Dados de demonstração restaurados.', 'info');
  }, [pushToast, sessionUserId]);

  const requireActor = useCallback((): ActionResult<User> => {
    if (!currentUser) {
      return { ok: false, error: 'Sessão expirada. Faça login novamente.' };
    }
    return { ok: true, data: currentUser };
  }, [currentUser]);

  const handleCreateTicket = useCallback(
    (input: CreateTicketInput): ActionResult<Ocorrencia> => {
      const actorRes = requireActor();
      if (!actorRes.ok) return actorRes;
      const res = createTicket(db, actorRes.data, input);
      if (!res.ok) {
        pushToast(res.error, 'error');
        return res;
      }
      commitDb(res.data.db);
      pushToast('Chamado registrado com sucesso.', 'success');
      return { ok: true, data: res.data.ticket };
    },
    [commitDb, db, pushToast, requireActor]
  );

  const handleUpdateTicket = useCallback(
    (ticketId: number, patch: UpdateTicketPatch): ActionResult<Ocorrencia> => {
      const actorRes = requireActor();
      if (!actorRes.ok) return actorRes;
      const res = updateTicket(db, actorRes.data, ticketId, patch);
      if (!res.ok) {
        pushToast(res.error, 'error');
        return res;
      }
      commitDb(res.data.db);
      pushToast('Chamado atualizado.', 'success');
      return { ok: true, data: res.data.ticket };
    },
    [commitDb, db, pushToast, requireActor]
  );

  const handleDeleteTicket = useCallback(
    (ticketId: number): ActionResult<void> => {
      const actorRes = requireActor();
      if (!actorRes.ok) return actorRes;
      const res = deleteTicket(db, actorRes.data, ticketId);
      if (!res.ok) {
        pushToast(res.error, 'error');
        return res;
      }
      commitDb(res.data);
      pushToast('Chamado excluído.', 'info');
      return { ok: true, data: undefined };
    },
    [commitDb, db, pushToast, requireActor]
  );

  const handleAddComment = useCallback(
    (ticketId: number, texto: string): ActionResult<Ocorrencia> => {
      const actorRes = requireActor();
      if (!actorRes.ok) return actorRes;
      const res = addTicketComment(db, actorRes.data, ticketId, texto);
      if (!res.ok) {
        pushToast(res.error, 'error');
        return res;
      }
      commitDb(res.data.db);
      pushToast('Comentário adicionado.', 'success');
      return { ok: true, data: res.data.ticket };
    },
    [commitDb, db, pushToast, requireActor]
  );

  const handleCreateUser = useCallback(
    (input: CreateUserInput): ActionResult<User> => {
      const actorRes = requireActor();
      if (!actorRes.ok) return actorRes;
      const res = createUser(db, actorRes.data, input);
      if (!res.ok) {
        pushToast(res.error, 'error');
        return res;
      }
      commitDb(res.data.db);
      pushToast('Usuário cadastrado.', 'success');
      return { ok: true, data: res.data.user };
    },
    [commitDb, db, pushToast, requireActor]
  );

  const handleUpdateUser = useCallback(
    (userId: number, patch: UpdateUserPatch): ActionResult<User> => {
      const actorRes = requireActor();
      if (!actorRes.ok) return actorRes;
      const res = updateUser(db, actorRes.data, userId, patch);
      if (!res.ok) {
        pushToast(res.error, 'error');
        return res;
      }
      commitDb(res.data.db);
      pushToast('Dados do usuário atualizados.', 'success');
      return { ok: true, data: res.data.user };
    },
    [commitDb, db, pushToast, requireActor]
  );

  const handleDeleteUser = useCallback(
    (userId: number): ActionResult<void> => {
      const actorRes = requireActor();
      if (!actorRes.ok) return actorRes;
      const res = deleteUser(db, actorRes.data, userId);
      if (!res.ok) {
        pushToast(res.error, 'error');
        return res;
      }
      commitDb(res.data);
      pushToast('Usuário excluído.', 'info');
      return { ok: true, data: undefined };
    },
    [commitDb, db, pushToast, requireActor]
  );

  const handleCreatePredio = useCallback(
    (nome: string): ActionResult<Predio> => {
      const actorRes = requireActor();
      if (!actorRes.ok) return actorRes;
      const res = createPredio(db, actorRes.data, nome);
      if (!res.ok) {
        pushToast(res.error, 'error');
        return res;
      }
      commitDb(res.data.db);
      pushToast('Prédio cadastrado.', 'success');
      return { ok: true, data: res.data.predio };
    },
    [commitDb, db, pushToast, requireActor]
  );

  const handleUpdatePredio = useCallback(
    (predioId: number, nome: string): ActionResult<Predio> => {
      const actorRes = requireActor();
      if (!actorRes.ok) return actorRes;
      const res = updatePredio(db, actorRes.data, predioId, nome);
      if (!res.ok) {
        pushToast(res.error, 'error');
        return res;
      }
      commitDb(res.data.db);
      pushToast('Prédio atualizado.', 'success');
      return { ok: true, data: res.data.predio };
    },
    [commitDb, db, pushToast, requireActor]
  );

  const handleDeletePredio = useCallback(
    (predioId: number): ActionResult<void> => {
      const actorRes = requireActor();
      if (!actorRes.ok) return actorRes;
      const res = deletePredio(db, actorRes.data, predioId);
      if (!res.ok) {
        pushToast(res.error, 'error');
        return res;
      }
      commitDb(res.data);
      pushToast('Prédio excluído.', 'info');
      return { ok: true, data: undefined };
    },
    [commitDb, db, pushToast, requireActor]
  );

  const handleCreateLocal = useCallback(
    (input: { nome: string; predioId: number; responsavelId: number }): ActionResult<Local> => {
      const actorRes = requireActor();
      if (!actorRes.ok) return actorRes;
      const res = createLocal(db, actorRes.data, input);
      if (!res.ok) {
        pushToast(res.error, 'error');
        return res;
      }
      commitDb(res.data.db);
      pushToast('Local cadastrado.', 'success');
      return { ok: true, data: res.data.local };
    },
    [commitDb, db, pushToast, requireActor]
  );

  const handleUpdateLocal = useCallback(
    (
      localId: number,
      patch: { nome: string; predioId: number; responsavelId: number }
    ): ActionResult<Local> => {
      const actorRes = requireActor();
      if (!actorRes.ok) return actorRes;
      const res = updateLocal(db, actorRes.data, localId, patch);
      if (!res.ok) {
        pushToast(res.error, 'error');
        return res;
      }
      commitDb(res.data.db);
      pushToast('Local atualizado.', 'success');
      return { ok: true, data: res.data.local };
    },
    [commitDb, db, pushToast, requireActor]
  );

  const handleDeleteLocal = useCallback(
    (localId: number): ActionResult<void> => {
      const actorRes = requireActor();
      if (!actorRes.ok) return actorRes;
      const res = deleteLocal(db, actorRes.data, localId);
      if (!res.ok) {
        pushToast(res.error, 'error');
        return res;
      }
      commitDb(res.data);
      pushToast('Local excluído.', 'info');
      return { ok: true, data: undefined };
    },
    [commitDb, db, pushToast, requireActor]
  );

  const handleCreateObjeto = useCallback(
    (input: { nome: string; localId: number }): ActionResult<Objeto> => {
      const actorRes = requireActor();
      if (!actorRes.ok) return actorRes;
      const res = createObjeto(db, actorRes.data, input);
      if (!res.ok) {
        pushToast(res.error, 'error');
        return res;
      }
      commitDb(res.data.db);
      pushToast('Objeto cadastrado.', 'success');
      return { ok: true, data: res.data.objeto };
    },
    [commitDb, db, pushToast, requireActor]
  );

  const handleUpdateObjeto = useCallback(
    (objetoId: number, patch: { nome: string; localId: number }): ActionResult<Objeto> => {
      const actorRes = requireActor();
      if (!actorRes.ok) return actorRes;
      const res = updateObjeto(db, actorRes.data, objetoId, patch);
      if (!res.ok) {
        pushToast(res.error, 'error');
        return res;
      }
      commitDb(res.data.db);
      pushToast('Objeto atualizado.', 'success');
      return { ok: true, data: res.data.objeto };
    },
    [commitDb, db, pushToast, requireActor]
  );

  const handleDeleteObjeto = useCallback(
    (objetoId: number): ActionResult<void> => {
      const actorRes = requireActor();
      if (!actorRes.ok) return actorRes;
      const res = deleteObjeto(db, actorRes.data, objetoId);
      if (!res.ok) {
        pushToast(res.error, 'error');
        return res;
      }
      commitDb(res.data);
      pushToast('Objeto excluído.', 'info');
      return { ok: true, data: undefined };
    },
    [commitDb, db, pushToast, requireActor]
  );

  const value = useMemo<OdeskContextValue>(
    () => ({
      db,
      currentUser,
      toasts,
      dismissToast,
      pushToast,
      login,
      loginDemoByRole,
      logout,
      resetDemoData,
      createTicket: handleCreateTicket,
      updateTicket: handleUpdateTicket,
      deleteTicket: handleDeleteTicket,
      addComment: handleAddComment,
      createUser: handleCreateUser,
      updateUser: handleUpdateUser,
      deleteUser: handleDeleteUser,
      createPredio: handleCreatePredio,
      updatePredio: handleUpdatePredio,
      deletePredio: handleDeletePredio,
      createLocal: handleCreateLocal,
      updateLocal: handleUpdateLocal,
      deleteLocal: handleDeleteLocal,
      createObjeto: handleCreateObjeto,
      updateObjeto: handleUpdateObjeto,
      deleteObjeto: handleDeleteObjeto,
    }),
    [
      currentUser,
      db,
      dismissToast,
      handleAddComment,
      handleCreateLocal,
      handleCreateObjeto,
      handleCreatePredio,
      handleCreateTicket,
      handleCreateUser,
      handleDeleteLocal,
      handleDeleteObjeto,
      handleDeletePredio,
      handleDeleteTicket,
      handleDeleteUser,
      handleUpdateLocal,
      handleUpdateObjeto,
      handleUpdatePredio,
      handleUpdateTicket,
      handleUpdateUser,
      login,
      loginDemoByRole,
      logout,
      pushToast,
      resetDemoData,
      toasts,
    ]
  );

  return <OdeskContext.Provider value={value}>{children}</OdeskContext.Provider>;
}

export function useOdesk(): OdeskContextValue {
  const ctx = useContext(OdeskContext);
  if (!ctx) {
    throw new Error('useOdesk deve ser usado dentro de OdeskProvider');
  }
  return ctx;
}
