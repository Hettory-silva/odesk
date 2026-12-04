import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Trash2 } from 'lucide-react';
import { useOdesk } from '../context/OdeskContext';
import {
  canCommentOnTicket,
  canDeleteTicket,
  canEditTicket,
} from '../store/domain';
import type { Prioridade, StatusId } from '../types/odesk';
import {
  formatDateTime,
  formatProtocol,
  PRIORITY_META,
  STATUS_META,
} from '../utils/format';
import { ProtocolCode } from '../components/ui/ProtocolCode';
import { StatusIndicator } from '../components/ui/StatusIndicator';
import { Avatar } from '../components/ui/Avatar';
import { Modal } from '../components/ui/Modal';

export function TicketDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { db, currentUser, updateTicket, deleteTicket, addComment } = useOdesk();

  const ticketId = Number(id);
  const ticket = db.ocorrencias.find((o) => o.id === ticketId) ?? null;

  const [titulo, setTitulo] = useState(ticket?.titulo ?? '');
  const [descricao, setDescricao] = useState(ticket?.descricao ?? '');
  const [statusId, setStatusId] = useState<StatusId>(ticket?.statusId ?? 1);
  const [prioridade, setPrioridade] = useState<Prioridade>(ticket?.prioridade ?? 'media');
  const [predioId, setPredioId] = useState<string>(ticket ? String(ticket.predioId) : '');
  const [localId, setLocalId] = useState<string>(ticket ? String(ticket.localId) : '');
  const [objetoId, setObjetoId] = useState<string>(ticket ? String(ticket.objetoId) : '');
  const [responsavelId, setResponsavelId] = useState<number>(ticket?.responsavelId ?? 0);
  const [commentText, setCommentText] = useState('');
  const [deleteOpen, setDeleteOpen] = useState(false);

  useEffect(() => {
    if (!ticket) return;
    setTitulo(ticket.titulo);
    setDescricao(ticket.descricao);
    setStatusId(ticket.statusId);
    setPrioridade(ticket.prioridade);
    setPredioId(String(ticket.predioId));
    setLocalId(String(ticket.localId));
    setObjetoId(String(ticket.objetoId));
    setResponsavelId(ticket.responsavelId);
  }, [ticket]);

  const userMap = useMemo(() => new Map(db.users.map((u) => [u.id, u])), [db.users]);
  const locaisFiltrados = useMemo(
    () => (predioId ? db.locais.filter((l) => l.predioId === Number(predioId)) : []),
    [db.locais, predioId]
  );
  const objetosFiltrados = useMemo(
    () => (localId ? db.objetos.filter((o) => o.localId === Number(localId)) : []),
    [db.objetos, localId]
  );
  const localSemObjetos = Boolean(localId && objetosFiltrados.length === 0);

  if (!ticket) {
    return (
      <div className="max-w-xl rounded-xl bg-white border border-black/[0.08] p-8 space-y-4">
        <h1 className="text-lg font-medium text-[#171717]">Chamado não encontrado</h1>
        <p className="text-sm text-[#525252]">
          O protocolo solicitado não existe ou foi removido.
        </p>
        <Link
          to="/app/chamados"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#1D35B3]"
        >
          <ArrowLeft size={16} strokeWidth={1.5} />
          <span>Voltar para chamados</span>
        </Link>
      </div>
    );
  }

  const predio = db.predios.find((p) => p.id === ticket.predioId);
  const local = db.locais.find((l) => l.id === ticket.localId);
  const objeto = db.objetos.find((o) => o.id === ticket.objetoId);
  const criador = userMap.get(ticket.criadoPorId);
  const responsavel = userMap.get(ticket.responsavelId);

  const allowEdit = canEditTicket(currentUser, ticket);
  const allowDelete = canDeleteTicket(currentUser, ticket);
  const allowComment = canCommentOnTicket(currentUser, ticket);
  const isAdmin = currentUser?.nivel === 9;

  const handlePredioChange = (nextPredioId: string) => {
    setPredioId(nextPredioId);
    setLocalId('');
    setObjetoId('');
  };

  const handleLocalChange = (nextLocalId: string) => {
    setLocalId(nextLocalId);
    setObjetoId('');
    const nextLocal = db.locais.find((l) => l.id === Number(nextLocalId));
    if (nextLocal) {
      setResponsavelId(nextLocal.responsavelId);
    }
  };

  const handleSave = (event: FormEvent) => {
    event.preventDefault();
    updateTicket(ticket.id, {
      titulo,
      descricao,
      statusId,
      prioridade,
      predioId: Number(predioId),
      localId: Number(localId),
      objetoId: Number(objetoId),
      responsavelId: isAdmin ? responsavelId : undefined,
    });
  };

  const handleSendComment = (event: FormEvent) => {
    event.preventDefault();
    const res = addComment(ticket.id, commentText);
    if (res.ok) {
      setCommentText('');
    }
  };

  const handleConfirmDelete = () => {
    const res = deleteTicket(ticket.id);
    if (res.ok) {
      navigate('/app/chamados', { replace: true });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <Link
            to="/app/chamados"
            className="inline-flex items-center gap-2 text-sm text-[#525252] hover:text-[#171717] transition-colors duration-150"
          >
            <ArrowLeft size={16} strokeWidth={1.5} />
            <span>Voltar para chamados</span>
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <ProtocolCode id={ticket.id} statusId={ticket.statusId} />
            <StatusIndicator statusId={ticket.statusId} />
            <span
              className="text-xs font-medium"
              style={{ color: PRIORITY_META[ticket.prioridade].color }}
            >
              Prioridade {PRIORITY_META[ticket.prioridade].label.toLowerCase()}
            </span>
          </div>
          <h1 className="text-[24px] sm:text-[28px] font-medium leading-[1.15] text-[#171717]">
            {ticket.titulo}
          </h1>
        </div>

        {allowDelete ? (
          <button
            type="button"
            onClick={() => setDeleteOpen(true)}
            className="h-9 px-3.5 rounded-lg border border-[#FECACA] bg-white hover:bg-[#FEF2F2] text-sm text-[#DC2626] inline-flex items-center gap-2 transition-colors duration-150"
          >
            <Trash2 size={16} strokeWidth={1.5} />
            <span>Excluir</span>
          </button>
        ) : null}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Description, Management Form & Timeline */}
        <div className="lg:col-span-8 space-y-6">
          <section className="rounded-xl bg-white border border-black/[0.08] p-6 space-y-3">
            <h2 className="text-sm font-medium text-[#171717]">Descrição da ocorrência</h2>
            <p className="text-sm text-[#525252] leading-relaxed whitespace-pre-wrap">
              {ticket.descricao}
            </p>
          </section>

          {allowEdit ? (
            <section className="rounded-xl bg-white border border-black/[0.08] p-6 space-y-4">
              <h2 className="text-sm font-medium text-[#171717]">Gestão do chamado</h2>
              <form onSubmit={handleSave} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="edit-status" className="block text-sm text-[#171717]">
                      Status do chamado
                    </label>
                    <select
                      id="edit-status"
                      value={statusId}
                      onChange={(e) => setStatusId(Number(e.target.value) as StatusId)}
                      className="w-full h-10 px-3 rounded-lg bg-[#FAFAFA] border border-black/[0.12] text-sm text-[#171717] focus:bg-white focus:outline-none focus:border-[#1D35B3]"
                    >
                      {([1, 2, 3, 4] as StatusId[]).map((s) => (
                        <option key={s} value={s}>
                          {STATUS_META[s].label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="edit-prioridade" className="block text-sm text-[#171717]">
                      Prioridade
                    </label>
                    <select
                      id="edit-prioridade"
                      value={prioridade}
                      onChange={(e) => setPrioridade(e.target.value as Prioridade)}
                      className="w-full h-10 px-3 rounded-lg bg-[#FAFAFA] border border-black/[0.12] text-sm text-[#171717] focus:bg-white focus:outline-none focus:border-[#1D35B3]"
                    >
                      <option value="baixa">Baixa</option>
                      <option value="media">Média</option>
                      <option value="alta">Alta</option>
                      <option value="urgente">Urgente</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="edit-predio" className="block text-sm text-[#171717]">
                      Prédio
                    </label>
                    <select
                      id="edit-predio"
                      required
                      value={predioId}
                      onChange={(e) => handlePredioChange(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg bg-[#FAFAFA] border border-black/[0.12] text-sm text-[#171717] focus:bg-white focus:outline-none focus:border-[#1D35B3]"
                    >
                      <option value="">Selecionar prédio</option>
                      {db.predios.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.nome}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="edit-local" className="block text-sm text-[#171717]">
                      Local
                    </label>
                    <select
                      id="edit-local"
                      required
                      disabled={!predioId}
                      value={localId}
                      onChange={(e) => handleLocalChange(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg bg-[#FAFAFA] border border-black/[0.12] text-sm text-[#171717] disabled:bg-[#F4F4F5] focus:bg-white focus:outline-none focus:border-[#1D35B3]"
                    >
                      <option value="">Selecionar local</option>
                      {locaisFiltrados.map((l) => (
                        <option key={l.id} value={l.id}>
                          {l.nome}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5 sm:col-span-2">
                    <label htmlFor="edit-objeto" className="block text-sm text-[#171717]">
                      Objeto
                    </label>
                    <select
                      id="edit-objeto"
                      required
                      disabled={!localId || localSemObjetos}
                      value={objetoId}
                      onChange={(e) => setObjetoId(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg bg-[#FAFAFA] border border-black/[0.12] text-sm text-[#171717] disabled:bg-[#F4F4F5] focus:bg-white focus:outline-none focus:border-[#1D35B3]"
                    >
                      <option value="">
                        {localSemObjetos ? 'Nenhum objeto neste local' : 'Selecionar objeto'}
                      </option>
                      {objetosFiltrados.map((o) => (
                        <option key={o.id} value={o.id}>
                          {o.nome}
                        </option>
                      ))}
                    </select>
                  </div>

                  {isAdmin ? (
                    <div className="space-y-1.5 sm:col-span-2">
                      <label htmlFor="edit-responsavel" className="block text-sm text-[#171717]">
                        Responsável atribuído
                      </label>
                      <select
                        id="edit-responsavel"
                        value={responsavelId}
                        onChange={(e) => setResponsavelId(Number(e.target.value))}
                        className="w-full h-10 px-3 rounded-lg bg-[#FAFAFA] border border-black/[0.12] text-sm text-[#171717] focus:bg-white focus:outline-none focus:border-[#1D35B3]"
                      >
                        {db.users.map((u) => (
                          <option key={u.id} value={u.id}>
                            {u.nome} {u.sobrenome} (RM {u.rm})
                          </option>
                        ))}
                      </select>
                    </div>
                  ) : null}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="edit-titulo" className="block text-sm text-[#171717]">
                    Título
                  </label>
                  <input
                    id="edit-titulo"
                    type="text"
                    required
                    value={titulo}
                    onChange={(e) => setTitulo(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg bg-[#FAFAFA] border border-black/[0.12] text-sm text-[#171717] focus:bg-white focus:outline-none focus:border-[#1D35B3]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="edit-descricao" className="block text-sm text-[#171717]">
                    Descrição
                  </label>
                  <textarea
                    id="edit-descricao"
                    required
                    rows={3}
                    value={descricao}
                    onChange={(e) => setDescricao(e.target.value)}
                    className="w-full p-3 rounded-lg bg-[#FAFAFA] border border-black/[0.12] text-sm text-[#171717] focus:bg-white focus:outline-none focus:border-[#1D35B3]"
                  />
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={!predioId || !localId || !objetoId || localSemObjetos}
                    className="h-9 px-4 rounded-lg bg-[#1D35B3] hover:bg-[#16298E] disabled:opacity-45 disabled:cursor-not-allowed text-white text-sm font-medium transition-colors duration-150"
                  >
                    Salvar alterações
                  </button>
                </div>
              </form>
            </section>
          ) : null}

          <section className="rounded-xl bg-white border border-black/[0.08] p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-medium text-[#171717]">Histórico e comentários</h2>
              <span className="font-mono text-xs tabular-nums text-[#737373]">
                {ticket.comentarios.length}{' '}
                {ticket.comentarios.length === 1 ? 'evento' : 'eventos'}
              </span>
            </div>

            <ol className="space-y-4">
              {ticket.comentarios.map((entry) => {
                const author = userMap.get(entry.autorId);
                const isStatusEvent = entry.tipo === 'status';
                return (
                  <li
                    key={entry.id}
                    className={`odesk-row-enter rounded-lg px-4 py-3 border ${
                      isStatusEvent
                        ? 'bg-[#FAFAFA] border-black/[0.06]'
                        : 'bg-white border-black/[0.08]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-medium text-[#171717]">
                        {author ? `${author.nome} ${author.sobrenome}` : 'Sistema'}
                      </span>
                      <span className="font-mono tabular-nums text-[#737373]">
                        {formatDateTime(entry.createdAt)}
                      </span>
                    </div>
                    <p
                      className={`text-sm mt-1.5 leading-relaxed ${
                        isStatusEvent ? 'text-[#525252]' : 'text-[#171717]'
                      }`}
                    >
                      {entry.texto}
                    </p>
                  </li>
                );
              })}
            </ol>

            {allowComment ? (
              <form
                onSubmit={handleSendComment}
                className="pt-4 border-t border-black/[0.08] space-y-3"
              >
                <label htmlFor="novo-comentario" className="block text-sm text-[#171717]">
                  Novo comentário
                </label>
                <textarea
                  id="novo-comentario"
                  rows={3}
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Registre uma atualização técnica ou observação"
                  className="w-full p-3 rounded-lg bg-[#FAFAFA] border border-black/[0.12] text-sm text-[#171717] placeholder:text-[#737373] focus:bg-white focus:outline-none focus:border-[#1D35B3]"
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={!commentText.trim()}
                    className="h-9 px-4 rounded-lg bg-[#171717] hover:bg-[#333333] disabled:opacity-40 text-white text-sm font-medium transition-colors duration-150"
                  >
                    Enviar comentário
                  </button>
                </div>
              </form>
            ) : null}
          </section>
        </div>

        {/* Right: Structured Metadata Sheet */}
        <aside className="lg:col-span-4 rounded-xl bg-white border border-black/[0.08] p-5 space-y-5">
          <h2 className="text-sm font-medium text-[#171717] pb-3 border-b border-black/[0.08]">
            Ficha técnica
          </h2>
          <dl className="space-y-4 text-sm">
            <div>
              <dt className="text-xs text-[#737373]">Prédio</dt>
              <dd className="text-[#171717] mt-0.5">{predio?.nome ?? '—'}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#737373]">Local</dt>
              <dd className="text-[#171717] mt-0.5">{local?.nome ?? '—'}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#737373]">Objeto</dt>
              <dd className="text-[#171717] mt-0.5">{objeto?.nome ?? '—'}</dd>
            </div>
            <div className="pt-3 border-t border-black/[0.08]">
              <dt className="text-xs text-[#737373] mb-1.5">Solicitante</dt>
              <dd className="flex items-center gap-2.5">
                {criador ? (
                  <>
                    <Avatar
                      nome={criador.nome}
                      sobrenome={criador.sobrenome}
                      avatar={criador.avatar}
                      size="sm"
                    />
                    <span className="text-[#171717]">
                      {criador.nome} {criador.sobrenome}
                    </span>
                  </>
                ) : (
                  '—'
                )}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#737373] mb-1.5">Responsável</dt>
              <dd className="flex items-center gap-2.5">
                {responsavel ? (
                  <>
                    <Avatar
                      nome={responsavel.nome}
                      sobrenome={responsavel.sobrenome}
                      avatar={responsavel.avatar}
                      size="sm"
                    />
                    <span className="text-[#171717]">
                      {responsavel.nome} {responsavel.sobrenome}
                    </span>
                  </>
                ) : (
                  '—'
                )}
              </dd>
            </div>
            <div className="pt-3 border-t border-black/[0.08] grid grid-cols-1 gap-3">
              <div>
                <dt className="text-xs text-[#737373]">Aberto em</dt>
                <dd className="font-mono text-xs tabular-nums text-[#525252] mt-0.5">
                  {formatDateTime(ticket.createdAt)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#737373]">Última atualização</dt>
                <dd className="font-mono text-xs tabular-nums text-[#525252] mt-0.5">
                  {formatDateTime(ticket.updatedAt)}
                </dd>
              </div>
            </div>
          </dl>
        </aside>
      </div>

      <Modal
        open={deleteOpen}
        title="Excluir chamado"
        onClose={() => setDeleteOpen(false)}
        maxWidthClass="max-w-md"
      >
        <div className="space-y-4">
          <p className="text-sm text-[#525252]">
            Confirma a exclusão do protocolo{' '}
            <span className="font-mono text-[#171717]">{formatProtocol(ticket.id)}</span>?
          </p>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setDeleteOpen(false)}
              className="h-9 px-4 rounded-lg border border-black/[0.1] bg-white hover:bg-[#F4F4F5] text-sm"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleConfirmDelete}
              className="h-9 px-4 rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] text-white text-sm font-medium"
            >
              Confirmar exclusão
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
