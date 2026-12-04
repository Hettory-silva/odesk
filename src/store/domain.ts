import type {
  ActionResult,
  Comentario,
  DashboardMetrics,
  Local,
  Objeto,
  Ocorrencia,
  OdeskDatabase,
  Predio,
  Prioridade,
  StatusId,
  TimelinePoint,
  User,
  UserRole,
} from '../types/odesk';
import { STATUS_META } from '../utils/format';

function nextNumericId(items: Array<{ id: number }>, startAt = 1): number {
  if (items.length === 0) return startAt;
  return Math.max(...items.map((item) => item.id)) + 1;
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function authenticateUser(
  db: OdeskDatabase,
  email: string,
  senha: string
): ActionResult<User> {
  const normalized = normalizeEmail(email);
  if (!normalized || !senha) {
    return { ok: false, error: 'Informe e-mail e senha para entrar.' };
  }
  const user = db.users.find(
    (u) => normalizeEmail(u.email) === normalized && u.senha === senha
  );
  if (!user) {
    return { ok: false, error: 'E-mail ou senha inválidos.' };
  }
  return { ok: true, data: user };
}

export function canEditTicket(actor: User | null, ticket: Ocorrencia): boolean {
  if (!actor) return false;
  return actor.nivel === 9 || (actor.nivel === 8 && ticket.responsavelId === actor.id);
}

export function canDeleteTicket(actor: User | null, ticket: Ocorrencia): boolean {
  return canEditTicket(actor, ticket);
}

export function canCommentOnTicket(actor: User | null, ticket: Ocorrencia): boolean {
  if (!actor) return false;
  if (actor.nivel === 9) return true;
  if (actor.nivel === 8) {
    return ticket.responsavelId === actor.id || ticket.criadoPorId === actor.id;
  }
  return ticket.criadoPorId === actor.id;
}

export function canManageUsers(actor: User | null): boolean {
  return actor?.nivel === 9;
}

export function canEditUser(actor: User | null, targetUserId: number): boolean {
  if (!actor) return false;
  return actor.nivel === 9 || actor.id === targetUserId;
}

export function canManageInfrastructure(actor: User | null): boolean {
  return actor?.nivel === 9;
}

export interface CreateTicketInput {
  titulo: string;
  descricao: string;
  prioridade: Prioridade;
  predioId: number;
  localId: number;
  objetoId: number;
}

export function createTicket(
  db: OdeskDatabase,
  actor: User,
  input: CreateTicketInput
): ActionResult<{ db: OdeskDatabase; ticket: Ocorrencia }> {
  const titulo = input.titulo.trim();
  const descricao = input.descricao.trim();
  if (!titulo) return { ok: false, error: 'Informe o título da ocorrência.' };
  if (!descricao) return { ok: false, error: 'Descreva o problema encontrado.' };

  const local = db.locais.find((l) => l.id === input.localId);
  if (!local) return { ok: false, error: 'Selecione um local válido.' };
  if (local.predioId !== input.predioId) {
    return { ok: false, error: 'O local selecionado não pertence ao prédio escolhido.' };
  }

  const objeto = db.objetos.find((o) => o.id === input.objetoId);
  if (!objeto || objeto.localId !== local.id) {
    return { ok: false, error: 'O objeto selecionado não pertence ao local escolhido.' };
  }

  const now = new Date().toISOString();
  const id = nextNumericId(db.ocorrencias, 101);
  const initialLog: Comentario = {
    id: `c-${id}-1`,
    autorId: actor.id,
    texto: 'Chamado aberto com status Pendente.',
    tipo: 'status',
    createdAt: now,
  };

  const ticket: Ocorrencia = {
    id,
    titulo,
    descricao,
    prioridade: input.prioridade,
    criadoPorId: actor.id,
    responsavelId: local.responsavelId,
    predioId: local.predioId,
    localId: local.id,
    objetoId: objeto.id,
    statusId: 1,
    comentarios: [initialLog],
    createdAt: now,
    updatedAt: now,
  };

  return {
    ok: true,
    data: {
      db: { ...db, ocorrencias: [ticket, ...db.ocorrencias] },
      ticket,
    },
  };
}

export interface UpdateTicketPatch {
  titulo?: string;
  descricao?: string;
  prioridade?: Prioridade;
  predioId?: number;
  localId?: number;
  objetoId?: number;
  statusId?: StatusId;
  responsavelId?: number;
}

export function updateTicket(
  db: OdeskDatabase,
  actor: User,
  ticketId: number,
  patch: UpdateTicketPatch
): ActionResult<{ db: OdeskDatabase; ticket: Ocorrencia }> {
  const existing = db.ocorrencias.find((o) => o.id === ticketId);
  if (!existing) return { ok: false, error: 'Chamado não encontrado.' };
  if (!canEditTicket(actor, existing)) {
    return { ok: false, error: 'Você não tem permissão para editar este chamado.' };
  }

  if (patch.responsavelId !== undefined && patch.responsavelId !== existing.responsavelId && actor.nivel !== 9) {
    return { ok: false, error: 'Apenas administradores podem reatribuir o responsável.' };
  }
  if (patch.responsavelId !== undefined && !db.users.some((u) => u.id === patch.responsavelId)) {
    return { ok: false, error: 'Selecione um responsável válido.' };
  }

  const nextLocalId = patch.localId ?? existing.localId;
  const local = db.locais.find((l) => l.id === nextLocalId);
  if (!local) return { ok: false, error: 'Local inválido.' };

  const nextPredioId = patch.predioId ?? local.predioId;
  if (local.predioId !== nextPredioId) {
    return { ok: false, error: 'O local selecionado não pertence ao prédio escolhido.' };
  }

  const nextObjetoId = patch.objetoId ?? existing.objetoId;
  const objeto = db.objetos.find((o) => o.id === nextObjetoId);
  if (!objeto || objeto.localId !== local.id) {
    return { ok: false, error: 'O objeto selecionado não pertence ao local escolhido.' };
  }

  const nextTitulo = patch.titulo !== undefined ? patch.titulo.trim() : existing.titulo;
  const nextDescricao = patch.descricao !== undefined ? patch.descricao.trim() : existing.descricao;
  if (!nextTitulo) return { ok: false, error: 'O título não pode ficar vazio.' };
  if (!nextDescricao) return { ok: false, error: 'A descrição não pode ficar vazia.' };

  const now = new Date().toISOString();
  const nextStatusId = patch.statusId ?? existing.statusId;
  const comentarios = [...existing.comentarios];

  if (nextStatusId !== existing.statusId) {
    comentarios.push({
      id: `c-${existing.id}-${comentarios.length + 1}-${Date.now()}`,
      autorId: actor.id,
      texto: `Status alterado para ${STATUS_META[nextStatusId].label}.`,
      tipo: 'status',
      createdAt: now,
    });
  }

  const nextResponsavelId =
    patch.responsavelId !== undefined
      ? patch.responsavelId
      : patch.localId !== undefined && patch.localId !== existing.localId
        ? local.responsavelId
        : existing.responsavelId;

  const updated: Ocorrencia = {
    ...existing,
    titulo: nextTitulo,
    descricao: nextDescricao,
    prioridade: patch.prioridade ?? existing.prioridade,
    predioId: nextPredioId,
    localId: nextLocalId,
    objetoId: nextObjetoId,
    statusId: nextStatusId,
    responsavelId: nextResponsavelId,
    comentarios,
    updatedAt: now,
  };

  return {
    ok: true,
    data: {
      db: {
        ...db,
        ocorrencias: db.ocorrencias.map((o) => (o.id === ticketId ? updated : o)),
      },
      ticket: updated,
    },
  };
}

export function deleteTicket(
  db: OdeskDatabase,
  actor: User,
  ticketId: number
): ActionResult<OdeskDatabase> {
  const existing = db.ocorrencias.find((o) => o.id === ticketId);
  if (!existing) return { ok: false, error: 'Chamado não encontrado.' };
  if (!canDeleteTicket(actor, existing)) {
    return { ok: false, error: 'Você não tem permissão para excluir este chamado.' };
  }
  return {
    ok: true,
    data: {
      ...db,
      ocorrencias: db.ocorrencias.filter((o) => o.id !== ticketId),
    },
  };
}

export function addTicketComment(
  db: OdeskDatabase,
  actor: User,
  ticketId: number,
  texto: string
): ActionResult<{ db: OdeskDatabase; ticket: Ocorrencia }> {
  const existing = db.ocorrencias.find((o) => o.id === ticketId);
  if (!existing) return { ok: false, error: 'Chamado não encontrado.' };
  if (!canCommentOnTicket(actor, existing)) {
    return { ok: false, error: 'Você não tem permissão para comentar neste chamado.' };
  }
  const clean = texto.trim();
  if (!clean) return { ok: false, error: 'Escreva um comentário antes de enviar.' };

  const now = new Date().toISOString();
  const comment: Comentario = {
    id: `c-${existing.id}-${existing.comentarios.length + 1}-${Date.now()}`,
    autorId: actor.id,
    texto: clean,
    tipo: 'comentario',
    createdAt: now,
  };

  const updated: Ocorrencia = {
    ...existing,
    comentarios: [...existing.comentarios, comment],
    updatedAt: now,
  };

  return {
    ok: true,
    data: {
      db: {
        ...db,
        ocorrencias: db.ocorrencias.map((o) => (o.id === ticketId ? updated : o)),
      },
      ticket: updated,
    },
  };
}

export interface CreateUserInput {
  nome: string;
  sobrenome: string;
  rm: string;
  email: string;
  senha: string;
  nivel: UserRole;
  avatar?: string;
}

export function createUser(
  db: OdeskDatabase,
  actor: User,
  input: CreateUserInput
): ActionResult<{ db: OdeskDatabase; user: User }> {
  if (!canManageUsers(actor)) {
    return { ok: false, error: 'Apenas administradores podem cadastrar usuários.' };
  }
  const nome = input.nome.trim();
  const sobrenome = input.sobrenome.trim();
  const rm = input.rm.trim();
  const email = normalizeEmail(input.email);
  if (!nome || !sobrenome || !rm || !email || !input.senha.trim()) {
    return { ok: false, error: 'Preencha todos os campos obrigatórios.' };
  }
  if (db.users.some((u) => normalizeEmail(u.email) === email)) {
    return { ok: false, error: 'Já existe um usuário cadastrado com este e-mail.' };
  }

  const user: User = {
    id: nextNumericId(db.users, 1),
    nome,
    sobrenome,
    rm,
    email,
    senha: input.senha,
    nivel: input.nivel,
    avatar: input.avatar,
    createdAt: new Date().toISOString(),
  };

  return {
    ok: true,
    data: {
      db: { ...db, users: [...db.users, user] },
      user,
    },
  };
}

export interface UpdateUserPatch {
  nome?: string;
  sobrenome?: string;
  rm?: string;
  email?: string;
  senha?: string;
  nivel?: UserRole;
  avatar?: string | null;
}

export function updateUser(
  db: OdeskDatabase,
  actor: User,
  userId: number,
  patch: UpdateUserPatch
): ActionResult<{ db: OdeskDatabase; user: User }> {
  const existing = db.users.find((u) => u.id === userId);
  if (!existing) return { ok: false, error: 'Usuário não encontrado.' };
  if (!canEditUser(actor, userId)) {
    return { ok: false, error: 'Você não tem permissão para editar este usuário.' };
  }

  if (patch.nivel !== undefined && patch.nivel !== existing.nivel && actor.nivel !== 9) {
    return { ok: false, error: 'Apenas administradores podem alterar o nível de acesso.' };
  }

  if (existing.nivel === 9 && patch.nivel !== undefined && patch.nivel !== 9) {
    const adminCount = db.users.filter((u) => u.nivel === 9).length;
    if (adminCount <= 1) {
      return { ok: false, error: 'Não é possível rebaixar o único administrador do sistema.' };
    }
  }

  const nextEmail = patch.email !== undefined ? normalizeEmail(patch.email) : existing.email;
  if (!nextEmail) return { ok: false, error: 'Informe um e-mail válido.' };
  if (db.users.some((u) => u.id !== userId && normalizeEmail(u.email) === nextEmail)) {
    return { ok: false, error: 'Já existe outro usuário cadastrado com este e-mail.' };
  }

  const nextNome = patch.nome !== undefined ? patch.nome.trim() : existing.nome;
  const nextSobrenome = patch.sobrenome !== undefined ? patch.sobrenome.trim() : existing.sobrenome;
  const nextRm = patch.rm !== undefined ? patch.rm.trim() : existing.rm;
  if (!nextNome || !nextSobrenome || !nextRm) {
    return { ok: false, error: 'Nome, sobrenome e RM são obrigatórios.' };
  }

  const nextAvatar =
    patch.avatar === null ? undefined : patch.avatar !== undefined ? patch.avatar : existing.avatar;

  const updated: User = {
    ...existing,
    nome: nextNome,
    sobrenome: nextSobrenome,
    rm: nextRm,
    email: nextEmail,
    senha: patch.senha && patch.senha.trim() ? patch.senha : existing.senha,
    nivel: patch.nivel ?? existing.nivel,
    avatar: nextAvatar,
  };

  return {
    ok: true,
    data: {
      db: {
        ...db,
        users: db.users.map((u) => (u.id === userId ? updated : u)),
      },
      user: updated,
    },
  };
}

export function deleteUser(
  db: OdeskDatabase,
  actor: User,
  userId: number
): ActionResult<OdeskDatabase> {
  if (!canManageUsers(actor)) {
    return { ok: false, error: 'Apenas administradores podem excluir usuários.' };
  }
  const existing = db.users.find((u) => u.id === userId);
  if (!existing) return { ok: false, error: 'Usuário não encontrado.' };

  if (actor.id === userId) {
    return { ok: false, error: 'Você não pode excluir o próprio usuário conectado.' };
  }

  if (existing.nivel === 9 && db.users.filter((u) => u.nivel === 9).length <= 1) {
    return { ok: false, error: 'Não é possível excluir o último administrador do sistema.' };
  }

  const isLocalResp = db.locais.some((l) => l.responsavelId === userId);
  if (isLocalResp) {
    return {
      ok: false,
      error: 'Este usuário é responsável por um ou mais locais. Reatribua os locais em Infraestrutura antes de excluir.',
    };
  }

  const hasTickets = db.ocorrencias.some(
    (o) => o.criadoPorId === userId || o.responsavelId === userId
  );
  if (hasTickets) {
    return {
      ok: false,
      error: 'Este usuário possui chamados vinculados e não pode ser excluído.',
    };
  }

  return {
    ok: true,
    data: {
      ...db,
      users: db.users.filter((u) => u.id !== userId),
    },
  };
}

export function createPredio(
  db: OdeskDatabase,
  actor: User,
  nome: string
): ActionResult<{ db: OdeskDatabase; predio: Predio }> {
  if (!canManageInfrastructure(actor)) {
    return { ok: false, error: 'Apenas administradores podem gerenciar prédios.' };
  }
  const clean = nome.trim();
  if (!clean) return { ok: false, error: 'Informe o nome do prédio.' };

  const predio: Predio = {
    id: nextNumericId(db.predios, 1),
    nome: clean,
    createdAt: new Date().toISOString(),
  };

  return {
    ok: true,
    data: { db: { ...db, predios: [...db.predios, predio] }, predio },
  };
}

export function updatePredio(
  db: OdeskDatabase,
  actor: User,
  predioId: number,
  nome: string
): ActionResult<{ db: OdeskDatabase; predio: Predio }> {
  if (!canManageInfrastructure(actor)) {
    return { ok: false, error: 'Apenas administradores podem gerenciar prédios.' };
  }
  const existing = db.predios.find((p) => p.id === predioId);
  if (!existing) return { ok: false, error: 'Prédio não encontrado.' };
  const clean = nome.trim();
  if (!clean) return { ok: false, error: 'Informe o nome do prédio.' };

  const predio: Predio = { ...existing, nome: clean };
  return {
    ok: true,
    data: {
      db: { ...db, predios: db.predios.map((p) => (p.id === predioId ? predio : p)) },
      predio,
    },
  };
}

export function deletePredio(
  db: OdeskDatabase,
  actor: User,
  predioId: number
): ActionResult<OdeskDatabase> {
  if (!canManageInfrastructure(actor)) {
    return { ok: false, error: 'Apenas administradores podem gerenciar prédios.' };
  }
  if (db.locais.some((l) => l.predioId === predioId)) {
    return {
      ok: false,
      error: 'Não é possível excluir este prédio pois existem locais vinculados a ele.',
    };
  }
  if (db.ocorrencias.some((o) => o.predioId === predioId)) {
    return {
      ok: false,
      error: 'Não é possível excluir este prédio pois existem chamados vinculados a ele.',
    };
  }
  return {
    ok: true,
    data: { ...db, predios: db.predios.filter((p) => p.id !== predioId) },
  };
}

export function createLocal(
  db: OdeskDatabase,
  actor: User,
  input: { nome: string; predioId: number; responsavelId: number }
): ActionResult<{ db: OdeskDatabase; local: Local }> {
  if (!canManageInfrastructure(actor)) {
    return { ok: false, error: 'Apenas administradores podem gerenciar locais.' };
  }
  const nome = input.nome.trim();
  if (!nome) return { ok: false, error: 'Informe o nome do local.' };
  if (!db.predios.some((p) => p.id === input.predioId)) {
    return { ok: false, error: 'Selecione um prédio válido.' };
  }
  if (!db.users.some((u) => u.id === input.responsavelId)) {
    return { ok: false, error: 'Selecione um responsável válido.' };
  }

  const local: Local = {
    id: nextNumericId(db.locais, 1),
    predioId: input.predioId,
    nome,
    responsavelId: input.responsavelId,
    createdAt: new Date().toISOString(),
  };

  return {
    ok: true,
    data: { db: { ...db, locais: [...db.locais, local] }, local },
  };
}

export function updateLocal(
  db: OdeskDatabase,
  actor: User,
  localId: number,
  patch: { nome: string; predioId: number; responsavelId: number }
): ActionResult<{ db: OdeskDatabase; local: Local }> {
  if (!canManageInfrastructure(actor)) {
    return { ok: false, error: 'Apenas administradores podem gerenciar locais.' };
  }
  const existing = db.locais.find((l) => l.id === localId);
  if (!existing) return { ok: false, error: 'Local não encontrado.' };
  const nome = patch.nome.trim();
  if (!nome) return { ok: false, error: 'Informe o nome do local.' };
  if (!db.predios.some((p) => p.id === patch.predioId)) {
    return { ok: false, error: 'Selecione um prédio válido.' };
  }
  if (!db.users.some((u) => u.id === patch.responsavelId)) {
    return { ok: false, error: 'Selecione um responsável válido.' };
  }

  const local: Local = {
    ...existing,
    nome,
    predioId: patch.predioId,
    responsavelId: patch.responsavelId,
  };

  const nextOcorrencias =
    patch.predioId !== existing.predioId
      ? db.ocorrencias.map((o) =>
          o.localId === localId ? { ...o, predioId: patch.predioId } : o
        )
      : db.ocorrencias;

  return {
    ok: true,
    data: {
      db: {
        ...db,
        locais: db.locais.map((l) => (l.id === localId ? local : l)),
        ocorrencias: nextOcorrencias,
      },
      local,
    },
  };
}

export function deleteLocal(
  db: OdeskDatabase,
  actor: User,
  localId: number
): ActionResult<OdeskDatabase> {
  if (!canManageInfrastructure(actor)) {
    return { ok: false, error: 'Apenas administradores podem gerenciar locais.' };
  }
  if (db.objetos.some((o) => o.localId === localId)) {
    return {
      ok: false,
      error: 'Não é possível excluir este local pois existem objetos vinculados a ele.',
    };
  }
  if (db.ocorrencias.some((o) => o.localId === localId)) {
    return {
      ok: false,
      error: 'Não é possível excluir este local pois existem chamados vinculados a ele.',
    };
  }
  return {
    ok: true,
    data: { ...db, locais: db.locais.filter((l) => l.id !== localId) },
  };
}

export function createObjeto(
  db: OdeskDatabase,
  actor: User,
  input: { nome: string; localId: number }
): ActionResult<{ db: OdeskDatabase; objeto: Objeto }> {
  if (!canManageInfrastructure(actor)) {
    return { ok: false, error: 'Apenas administradores podem gerenciar objetos.' };
  }
  const nome = input.nome.trim();
  if (!nome) return { ok: false, error: 'Informe o nome do objeto.' };
  if (!db.locais.some((l) => l.id === input.localId)) {
    return { ok: false, error: 'Selecione um local válido.' };
  }

  const objeto: Objeto = {
    id: nextNumericId(db.objetos, 1),
    localId: input.localId,
    nome,
    createdAt: new Date().toISOString(),
  };

  return {
    ok: true,
    data: { db: { ...db, objetos: [...db.objetos, objeto] }, objeto },
  };
}

export function updateObjeto(
  db: OdeskDatabase,
  actor: User,
  objetoId: number,
  patch: { nome: string; localId: number }
): ActionResult<{ db: OdeskDatabase; objeto: Objeto }> {
  if (!canManageInfrastructure(actor)) {
    return { ok: false, error: 'Apenas administradores podem gerenciar objetos.' };
  }
  const existing = db.objetos.find((o) => o.id === objetoId);
  if (!existing) return { ok: false, error: 'Objeto não encontrado.' };
  const nome = patch.nome.trim();
  if (!nome) return { ok: false, error: 'Informe o nome do objeto.' };
  if (!db.locais.some((l) => l.id === patch.localId)) {
    return { ok: false, error: 'Selecione um local válido.' };
  }
  if (
    patch.localId !== existing.localId &&
    db.ocorrencias.some((o) => o.objetoId === objetoId)
  ) {
    return {
      ok: false,
      error: 'Não é possível mover este objeto para outro local pois existem chamados vinculados a ele.',
    };
  }

  const objeto: Objeto = { ...existing, nome, localId: patch.localId };
  return {
    ok: true,
    data: {
      db: { ...db, objetos: db.objetos.map((o) => (o.id === objetoId ? objeto : o)) },
      objeto,
    },
  };
}

export function deleteObjeto(
  db: OdeskDatabase,
  actor: User,
  objetoId: number
): ActionResult<OdeskDatabase> {
  if (!canManageInfrastructure(actor)) {
    return { ok: false, error: 'Apenas administradores podem gerenciar objetos.' };
  }
  if (db.ocorrencias.some((o) => o.objetoId === objetoId)) {
    return {
      ok: false,
      error: 'Não é possível excluir este objeto pois existem chamados vinculados a ele.',
    };
  }
  return {
    ok: true,
    data: { ...db, objetos: db.objetos.filter((o) => o.id !== objetoId) },
  };
}

export function getDashboardMetrics(db: OdeskDatabase): DashboardMetrics {
  const total = db.ocorrencias.length;
  const pendentes = db.ocorrencias.filter((o) => o.statusId === 1).length;
  const emAnalise = db.ocorrencias.filter((o) => o.statusId === 2).length;
  const emAndamento = db.ocorrencias.filter((o) => o.statusId === 3).length;
  const concluidas = db.ocorrencias.filter((o) => o.statusId === 4).length;
  const taxaResolucao = total === 0 ? 0 : Math.round((concluidas / total) * 100);

  const porPredio = db.predios.map((predio) => {
    const list = db.ocorrencias.filter((o) => o.predioId === predio.id);
    return {
      predioId: predio.id,
      predioNome: predio.nome,
      total: list.length,
      pendentes: list.filter((o) => o.statusId === 1).length,
      emAnalise: list.filter((o) => o.statusId === 2).length,
      emAndamento: list.filter((o) => o.statusId === 3).length,
      concluidas: list.filter((o) => o.statusId === 4).length,
    };
  });

  return {
    total,
    pendentes,
    emAnalise,
    emAndamento,
    concluidas,
    taxaResolucao,
    porPredio,
  };
}

function toDateKey(iso: string): string | null {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getTicketTimelineSeries(db: OdeskDatabase): TimelinePoint[] {
  if (db.ocorrencias.length === 0) return [];

  const buckets = new Map<string, { abertos: number; concluidos: number }>();

  const ensureBucket = (key: string) => {
    const existing = buckets.get(key);
    if (existing) return existing;
    const created = { abertos: 0, concluidos: 0 };
    buckets.set(key, created);
    return created;
  };

  for (const ticket of db.ocorrencias) {
    const createdKey = toDateKey(ticket.createdAt);
    if (createdKey) {
      ensureBucket(createdKey).abertos += 1;
    }
    if (ticket.statusId === 4) {
      const doneKey = toDateKey(ticket.updatedAt) ?? createdKey;
      if (doneKey) {
        ensureBucket(doneKey).concluidos += 1;
      }
    }
  }

  const sortedKeys = Array.from(buckets.keys()).sort();
  let abertosAcumulados = 0;
  let concluidosAcumulados = 0;

  return sortedKeys.map((dateKey) => {
    const bucket = buckets.get(dateKey)!;
    abertosAcumulados += bucket.abertos;
    concluidosAcumulados += bucket.concluidos;
    const [, month, day] = dateKey.split('-');
    return {
      dateKey,
      label: `${day}/${month}`,
      abertosDia: bucket.abertos,
      concluidosDia: bucket.concluidos,
      abertosAcumulados,
      concluidosAcumulados,
    };
  });
}
