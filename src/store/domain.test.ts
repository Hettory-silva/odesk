import { createSeedDatabase } from '../data/seed';
import { formatProtocol } from '../utils/format';
import {
  authenticateUser,
  createTicket,
  updateTicket,
  deleteTicket,
  addTicketComment,
  createUser,
  updateUser,
  deleteUser,
  updateLocal,
  updateObjeto,
  deletePredio,
  deleteLocal,
  deleteObjeto,
  getDashboardMetrics,
  getTicketTimelineSeries,
} from './domain';

describe('O-Desk domain engine', () => {
  test('formatProtocol gera código OD-0105 com 4 dígitos', () => {
    expect(formatProtocol(105)).toBe('OD-0105');
    expect(formatProtocol(7)).toBe('OD-0007');
  });

  test('createSeedDatabase contém 3 prédios, 5 usuários, 10 locais e 10 chamados limpos', () => {
    const db = createSeedDatabase();
    expect(db.predios).toHaveLength(3);
    expect(db.users).toHaveLength(5);
    expect(db.locais.length).toBeGreaterThanOrEqual(10);
    expect(db.ocorrencias).toHaveLength(10);

    const joined = JSON.stringify(db.ocorrencias).toLowerCase();
    expect(joined).not.toContain('fudeu');
    expect(joined).not.toContain('asdasd');
  });

  test('authenticateUser valida e-mail case-insensitive e retorna erro em credenciais inválidas', () => {
    const db = createSeedDatabase();
    const ok = authenticateUser(db, '  HETTORY.SILVA@ETEC.SP.GOV.BR ', '123456');
    expect(ok.ok).toBe(true);
    if (ok.ok) {
      expect(ok.data.nivel).toBe(9);
    }

    const fail = authenticateUser(db, 'hettory.silva@etec.sp.gov.br', 'errada');
    expect(fail.ok).toBe(false);
    if (!fail.ok) {
      expect(fail.error).toMatch(/inválid/i);
    }
  });

  test('createTicket atribui automaticamente o responsavelId a partir do localId e cria log inicial', () => {
    const db = createSeedDatabase();
    const aluno = db.users.find((u) => u.nivel === 1)!;
    const local = db.locais[0];
    const objeto = db.objetos.find((o) => o.localId === local.id)!;

    const result = createTicket(db, aluno, {
      titulo: 'Tomada sem energia',
      descricao: 'A tomada perto da mesa do professor não funciona.',
      prioridade: 'alta',
      predioId: local.predioId,
      localId: local.id,
      objetoId: objeto.id,
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.ticket.responsavelId).toBe(local.responsavelId);
      expect(result.data.ticket.statusId).toBe(1);
      expect(result.data.ticket.comentarios).toHaveLength(1);
      expect(result.data.ticket.comentarios[0].tipo).toBe('status');
    }
  });

  test('createTicket rejeita objetoId que não pertence ao localId selecionado', () => {
    const db = createSeedDatabase();
    const aluno = db.users.find((u) => u.nivel === 1)!;
    const localA = db.locais[0];
    const objetoOutroLocal = db.objetos.find((o) => o.localId !== localA.id)!;

    const result = createTicket(db, aluno, {
      titulo: 'Falha de vínculo',
      descricao: 'Tentativa de vincular objeto de outro local.',
      prioridade: 'media',
      predioId: localA.predioId,
      localId: localA.id,
      objetoId: objetoOutroLocal.id,
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toMatch(/objeto/i);
    }
  });

  test('updateTicket registra evento tipo status ao mudar status e bloqueia usuário nível 1', () => {
    const db = createSeedDatabase();
    const aluno = db.users.find((u) => u.nivel === 1)!;
    const ticket = db.ocorrencias[0];
    const responsavel = db.users.find((u) => u.id === ticket.responsavelId)!;

    const denied = updateTicket(db, aluno, ticket.id, { statusId: 3 });
    expect(denied.ok).toBe(false);

    const nextStatus = ticket.statusId === 3 ? 4 : 3;
    const updated = updateTicket(db, responsavel, ticket.id, { statusId: nextStatus });
    expect(updated.ok).toBe(true);
    if (updated.ok) {
      expect(updated.data.ticket.statusId).toBe(nextStatus);
      const last = updated.data.ticket.comentarios.at(-1)!;
      expect(last.tipo).toBe('status');
    }
  });

  test('addTicketComment permite criador comentar no próprio chamado e bloqueia terceiro usuário nível 1', () => {
    const db = createSeedDatabase();
    const admin = db.users.find((u) => u.nivel === 9)!;
    const aluno = db.users.find((u) => u.nivel === 1)!;
    const ticketDoAdmin = db.ocorrencias.find((t) => t.criadoPorId === admin.id && t.responsavelId !== aluno.id)!;

    const blocked = addTicketComment(db, aluno, ticketDoAdmin.id, 'Comentário indevido');
    expect(blocked.ok).toBe(false);

    const allowed = addTicketComment(db, admin, ticketDoAdmin.id, 'Equipe acionada para verificação');
    expect(allowed.ok).toBe(true);
    if (allowed.ok) {
      expect(allowed.data.ticket.comentarios.at(-1)?.texto).toBe('Equipe acionada para verificação');
    }
  });

  test('deleteTicket permite Admin e Responsável dono, bloqueia Usuário nível 1', () => {
    const db = createSeedDatabase();
    const aluno = db.users.find((u) => u.nivel === 1)!;
    const admin = db.users.find((u) => u.nivel === 9)!;
    const ticket = db.ocorrencias[0];

    expect(deleteTicket(db, aluno, ticket.id).ok).toBe(false);
    const del = deleteTicket(db, admin, ticket.id);
    expect(del.ok).toBe(true);
    if (del.ok) {
      expect(del.data.ocorrencias.find((t) => t.id === ticket.id)).toBeUndefined();
    }
  });

  test('createUser e updateUser rejeitam e-mail duplicado com diferença de caixa ou espaços', () => {
    const db = createSeedDatabase();
    const admin = db.users.find((u) => u.nivel === 9)!;

    const dupCreate = createUser(db, admin, {
      nome: 'Duplicado',
      sobrenome: 'Teste',
      rm: '99999',
      email: '  HETTORY.SILVA@ETEC.SP.GOV.BR ',
      senha: '123456',
      nivel: 1,
    });
    expect(dupCreate.ok).toBe(false);
    if (!dupCreate.ok) {
      expect(dupCreate.error).toMatch(/e-mail/i);
    }

    const aluno = db.users.find((u) => u.nivel === 1)!;
    const dupUpdate = updateUser(db, admin, aluno.id, {
      email: 'HETTORY.SILVA@etec.sp.gov.br',
    });
    expect(dupUpdate.ok).toBe(false);
  });

  test('updateUser impede usuário nível 1 ou 8 de elevar o próprio nível ou editar outro usuário', () => {
    const db = createSeedDatabase();
    const aluno = db.users.find((u) => u.nivel === 1)!;
    const admin = db.users.find((u) => u.nivel === 9)!;

    const escalate = updateUser(db, aluno, aluno.id, { nivel: 9 });
    expect(escalate.ok).toBe(false);

    const editOther = updateUser(db, aluno, admin.id, { nome: 'Invadido' });
    expect(editOther.ok).toBe(false);

    const selfOk = updateUser(db, aluno, aluno.id, { nome: 'Ana Clara' });
    expect(selfOk.ok).toBe(true);
    if (selfOk.ok) {
      expect(selfOk.data.user.nome).toBe('Ana Clara');
      expect(selfOk.data.user.nivel).toBe(1);
    }
  });

  test('deleteUser bloqueia exclusão do próprio Admin, do último Admin e de usuário com vínculos', () => {
    const db = createSeedDatabase();
    const admins = db.users.filter((u) => u.nivel === 9);
    const admin = admins[0];

    expect(deleteUser(db, admin, admin.id).ok).toBe(false);

    const respEmUso = db.users.find((u) => u.nivel === 8)!;
    const linked = deleteUser(db, admin, respEmUso.id);
    expect(linked.ok).toBe(false);
    if (!linked.ok) {
      expect(linked.error).toMatch(/vinculad|responsável|chamado/i);
    }

    const singleAdminDb = {
      ...db,
      users: db.users.filter((u) => u.nivel !== 9 || u.id === admin.id),
    };
    expect(deleteUser(singleAdminDb, admin, admin.id).ok).toBe(false);
  });

  test('deletePredio, deleteLocal e deleteObjeto bloqueiam exclusão quando há registros vinculados', () => {
    const db = createSeedDatabase();
    const admin = db.users.find((u) => u.nivel === 9)!;
    const ticket = db.ocorrencias[0];

    expect(deletePredio(db, admin, ticket.predioId).ok).toBe(false);
    expect(deleteLocal(db, admin, ticket.localId).ok).toBe(false);
    expect(deleteObjeto(db, admin, ticket.objetoId).ok).toBe(false);
  });

  test('getDashboardMetrics calcula contagens por status e taxa de resolução', () => {
    const db = createSeedDatabase();
    const metrics = getDashboardMetrics(db);
    expect(metrics.total).toBe(10);
    expect(metrics.pendentes + metrics.emAnalise + metrics.emAndamento + metrics.concluidas).toBe(10);
    expect(metrics.taxaResolucao).toBe(Math.round((metrics.concluidas / metrics.total) * 100));
    expect(metrics.porPredio).toHaveLength(3);
  });

  test('updateLocal valida FKs e sincroniza predioId dos chamados vinculados ao mover local', () => {
    const db = createSeedDatabase();
    const admin = db.users.find((u) => u.nivel === 9)!;
    const local = db.locais[0];

    expect(
      updateLocal(db, admin, local.id, { nome: local.nome, predioId: 999, responsavelId: local.responsavelId }).ok
    ).toBe(false);
    expect(
      updateLocal(db, admin, local.id, { nome: local.nome, predioId: local.predioId, responsavelId: 999 }).ok
    ).toBe(false);

    const moved = updateLocal(db, admin, local.id, {
      nome: local.nome,
      predioId: 3,
      responsavelId: local.responsavelId,
    });
    expect(moved.ok).toBe(true);
    if (moved.ok) {
      const linkedTickets = moved.data.db.ocorrencias.filter((o) => o.localId === local.id);
      expect(linkedTickets.length).toBeGreaterThan(0);
      expect(linkedTickets.every((o) => o.predioId === 3)).toBe(true);
    }
  });

  test('updateObjeto valida localId e bloqueia mover objeto vinculado a chamados para outro local', () => {
    const db = createSeedDatabase();
    const admin = db.users.find((u) => u.nivel === 9)!;
    const ticket = db.ocorrencias[0];
    const objeto = db.objetos.find((o) => o.id === ticket.objetoId)!;
    const outroLocal = db.locais.find((l) => l.id !== objeto.localId)!;

    expect(updateObjeto(db, admin, objeto.id, { nome: objeto.nome, localId: 999 }).ok).toBe(false);
    const moveBlocked = updateObjeto(db, admin, objeto.id, { nome: objeto.nome, localId: outroLocal.id });
    expect(moveBlocked.ok).toBe(false);
    if (!moveBlocked.ok) {
      expect(moveBlocked.error).toMatch(/chamados vinculados/i);
    }
  });

  test('updateTicket rejeita responsavelId inexistente', () => {
    const db = createSeedDatabase();
    const admin = db.users.find((u) => u.nivel === 9)!;
    const ticket = db.ocorrencias[0];

    const invalid = updateTicket(db, admin, ticket.id, { responsavelId: 9999 });
    expect(invalid.ok).toBe(false);
  });

  test('getTicketTimelineSeries retorna série ordenada acumulada de abertos e concluídos', () => {
    const db = createSeedDatabase();
    const series = getTicketTimelineSeries(db);
    expect(series.length).toBeGreaterThanOrEqual(5);
    const last = series.at(-1)!;
    expect(last.abertosAcumulados).toBe(10);
    expect(last.concluidosAcumulados).toBe(3);
    for (let i = 1; i < series.length; i++) {
      expect(series[i].dateKey > series[i - 1].dateKey).toBe(true);
      expect(series[i].abertosAcumulados).toBeGreaterThanOrEqual(series[i - 1].abertosAcumulados);
    }
  });
});
