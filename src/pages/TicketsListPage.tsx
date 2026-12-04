import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChevronDown, Eye, Plus, Search, Trash2 } from 'lucide-react';
import { useOdesk } from '../context/OdeskContext';
import { canDeleteTicket } from '../store/domain';
import type { Prioridade, StatusId } from '../types/odesk';
import { formatDate, formatProtocol, PRIORITY_META, STATUS_META } from '../utils/format';
import { ProtocolCode } from '../components/ui/ProtocolCode';
import { StatusIndicator } from '../components/ui/StatusIndicator';
import { Modal } from '../components/ui/Modal';

type ScopeFilter = 'all' | 'created' | 'assigned';

export function TicketsListPage() {
  const { db, currentUser, deleteTicket } = useOdesk();
  const [searchParams] = useSearchParams();

  const initialStatus = searchParams.get('status') ?? '';

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>(initialStatus);

  useEffect(() => {
    setStatusFilter(searchParams.get('status') ?? '');
  }, [searchParams]);
  const [predioFilter, setPredioFilter] = useState<string>('');
  const [prioFilter, setPrioFilter] = useState<string>('');
  const [scopeFilter, setScopeFilter] = useState<ScopeFilter>('all');
  const [ticketToDelete, setTicketToDelete] = useState<number | null>(null);

  const predioMap = useMemo(
    () => new Map(db.predios.map((p) => [p.id, p.nome])),
    [db.predios]
  );
  const localMap = useMemo(
    () => new Map(db.locais.map((l) => [l.id, l.nome])),
    [db.locais]
  );
  const objetoMap = useMemo(
    () => new Map(db.objetos.map((o) => [o.id, o.nome])),
    [db.objetos]
  );
  const userMap = useMemo(
    () => new Map(db.users.map((u) => [u.id, `${u.nome} ${u.sobrenome}`])),
    [db.users]
  );

  const filteredTickets = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...db.ocorrencias]
      .sort((a, b) => b.id - a.id)
      .filter((t) => {
        if (statusFilter && t.statusId !== Number(statusFilter)) return false;
        if (predioFilter && t.predioId !== Number(predioFilter)) return false;
        if (prioFilter && t.prioridade !== prioFilter) return false;
        if (scopeFilter === 'created' && currentUser && t.criadoPorId !== currentUser.id) {
          return false;
        }
        if (scopeFilter === 'assigned' && currentUser && t.responsavelId !== currentUser.id) {
          return false;
        }
        if (!q) return true;
        const haystack = [
          formatProtocol(t.id),
          t.titulo,
          t.descricao,
          predioMap.get(t.predioId) ?? '',
          localMap.get(t.localId) ?? '',
          objetoMap.get(t.objetoId) ?? '',
          userMap.get(t.criadoPorId) ?? '',
          userMap.get(t.responsavelId) ?? '',
        ]
          .join(' ')
          .toLowerCase();
        return haystack.includes(q);
      });
  }, [
    currentUser,
    db.ocorrencias,
    localMap,
    objetoMap,
    predioFilter,
    predioMap,
    prioFilter,
    query,
    scopeFilter,
    statusFilter,
    userMap,
  ]);

  const confirmDelete = () => {
    if (ticketToDelete === null) return;
    deleteTicket(ticketToDelete);
    setTicketToDelete(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-medium leading-[1.15] text-[#171717]">Chamados</h1>
          <p className="text-sm text-[#525252] mt-1 font-mono tabular-nums">
            {filteredTickets.length} de {db.ocorrencias.length} ocorrências
          </p>
        </div>
        <Link
          to="/app/chamados/novo"
          className="h-9 px-4 rounded-lg bg-[#1D35B3] hover:bg-[#16298E] text-white text-sm font-medium inline-flex items-center gap-2 transition-colors duration-150"
        >
          <Plus size={16} strokeWidth={1.5} />
          <span>Abrir chamado</span>
        </Link>
      </div>

      {/* Filters */}
      <div className="rounded-xl bg-white border border-black/[0.08] p-4 space-y-3">
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-3 items-center">
          <div className="xl:col-span-5 relative">
            <Search
              size={16}
              strokeWidth={1.5}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#737373] pointer-events-none"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar por protocolo, título, local ou responsável"
              aria-label="Buscar chamados"
              className="w-full h-9 pl-9 pr-3 rounded-lg bg-[#FAFAFA] border border-black/[0.1] text-sm text-[#171717] placeholder:text-[#737373] focus:bg-white focus:outline-none focus:border-[#1D35B3]"
            />
          </div>

          <div className="xl:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="relative">
              <select
                aria-label="Status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full h-9 px-8 rounded-lg appearance-none bg-[#FAFAFA] border border-black/[0.1] text-sm text-center text-[#171717] truncate focus:bg-white focus:outline-none focus:border-[#1D35B3]"
              >
                <option value="">Todos os status</option>
                {([1, 2, 3, 4] as StatusId[]).map((id) => (
                  <option key={id} value={id}>
                    {STATUS_META[id].label}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={15}
                strokeWidth={1.5}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#737373] pointer-events-none"
              />
            </div>

            <div className="relative">
              <select
                aria-label="Prédio"
                value={predioFilter}
                onChange={(e) => setPredioFilter(e.target.value)}
                className="w-full h-9 px-8 rounded-lg appearance-none bg-[#FAFAFA] border border-black/[0.1] text-sm text-center text-[#171717] truncate focus:bg-white focus:outline-none focus:border-[#1D35B3]"
              >
                <option value="">Todos os prédios</option>
                {db.predios.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nome}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={15}
                strokeWidth={1.5}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#737373] pointer-events-none"
              />
            </div>

            <div className="relative">
              <select
                aria-label="Prioridade"
                value={prioFilter}
                onChange={(e) => setPrioFilter(e.target.value)}
                className="w-full h-9 px-8 rounded-lg appearance-none bg-[#FAFAFA] border border-black/[0.1] text-sm text-center text-[#171717] truncate focus:bg-white focus:outline-none focus:border-[#1D35B3]"
              >
                <option value="">Todas prioridades</option>
                {(['baixa', 'media', 'alta', 'urgente'] as Prioridade[]).map((prio) => (
                  <option key={prio} value={prio}>
                    {PRIORITY_META[prio].label}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={15}
                strokeWidth={1.5}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#737373] pointer-events-none"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
          {(
            [
              { key: 'all', label: 'Todos' },
              { key: 'created', label: 'Criados por mim' },
              { key: 'assigned', label: 'Sob minha responsabilidade' },
            ] as const
          ).map((tab) => {
            const active = scopeFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setScopeFilter(tab.key)}
                className={`h-8 px-3 rounded-lg text-xs font-medium transition-colors duration-150 ${
                  active
                    ? 'bg-[#171717] text-white'
                    : 'bg-[#F4F4F5] text-[#525252] hover:text-[#171717]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Desktop & Tablet Responsive Table (Zero Horizontal Scroll) */}
      <div
        key={`table-${scopeFilter}`}
        className="odesk-row-enter hidden md:block rounded-xl bg-white border border-black/[0.08] overflow-hidden"
      >
        <table className="w-full table-fixed text-left border-collapse">
          <thead>
            <tr className="bg-[#FAFAFA] border-b border-black/[0.08] text-xs font-medium text-[#525252]">
              <th className="py-3 px-4 font-medium text-center w-[98px]">Protocolo</th>
              <th className="py-3 px-4 font-medium text-left">Ocorrência e local</th>
              <th className="hidden xl:table-cell py-3 px-4 font-medium text-center w-[140px]">Solicitante</th>
              <th className="py-3 px-4 font-medium text-center w-[156px]">Responsável</th>
              <th className="hidden xl:table-cell py-3 px-4 font-medium text-center w-[96px]">Prioridade</th>
              <th className="py-3 px-4 font-medium text-center w-[136px]">Status</th>
              <th className="py-3 px-4 font-medium text-center w-[88px]">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black/[0.06] text-sm">
            {filteredTickets.map((ticket, idx) => {
              const allowDelete = canDeleteTicket(currentUser, ticket);
              return (
                <tr
                  key={ticket.id}
                  style={{ ['--stagger-i' as string]: Math.min(idx, 7) }}
                  className="odesk-row-enter hover:bg-[#F4F4F5]/75 transition-colors duration-150"
                >
                  <td className="py-3.5 px-4 align-middle text-center whitespace-nowrap">
                    <ProtocolCode id={ticket.id} />
                  </td>
                  <td className="py-3.5 px-4 align-middle text-left min-w-0">
                    <Link
                      to={`/app/chamados/${ticket.id}`}
                      className="font-medium text-[#171717] hover:text-[#1D35B3] transition-colors duration-150 block truncate"
                      title={ticket.titulo}
                    >
                      {ticket.titulo}
                    </Link>
                    <div className="text-xs text-[#737373] truncate mt-0.5">
                      {localMap.get(ticket.localId)} • {predioMap.get(ticket.predioId)}
                    </div>
                  </td>
                  <td className="hidden xl:table-cell py-3.5 px-4 align-middle text-center text-[#525252] truncate">
                    {userMap.get(ticket.criadoPorId) ?? '—'}
                  </td>
                  <td className="py-3.5 px-4 align-middle text-center min-w-0">
                    <div className="text-[#171717] truncate">
                      {userMap.get(ticket.responsavelId) ?? '—'}
                    </div>
                    <div className="xl:hidden text-xs text-[#737373] truncate mt-0.5">
                      Por {userMap.get(ticket.criadoPorId) ?? '—'}
                    </div>
                  </td>
                  <td className="hidden xl:table-cell py-3.5 px-4 align-middle text-center whitespace-nowrap">
                    <span
                      className="text-xs font-medium"
                      style={{ color: PRIORITY_META[ticket.prioridade].color }}
                    >
                      {PRIORITY_META[ticket.prioridade].label}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 align-middle text-center whitespace-nowrap">
                    <div className="inline-flex justify-center">
                      <StatusIndicator statusId={ticket.statusId} />
                    </div>
                    <div
                      className="xl:hidden text-[11px] font-medium mt-0.5"
                      style={{ color: PRIORITY_META[ticket.prioridade].color }}
                    >
                      {PRIORITY_META[ticket.prioridade].label}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 align-middle text-center whitespace-nowrap">
                    <div className="inline-flex items-center gap-1">
                      <Link
                        to={`/app/chamados/${ticket.id}`}
                        aria-label={`Ver chamado ${formatProtocol(ticket.id)}`}
                        className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-[#525252] hover:bg-[#F4F4F5] hover:text-[#171717] transition-colors duration-150"
                      >
                        <Eye size={16} strokeWidth={1.5} />
                      </Link>
                      {allowDelete ? (
                        <button
                          type="button"
                          onClick={() => setTicketToDelete(ticket.id)}
                          aria-label={`Excluir chamado ${formatProtocol(ticket.id)}`}
                          className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-[#525252] hover:bg-[#FEF2F2] hover:text-[#DC2626] transition-colors duration-150"
                        >
                          <Trash2 size={16} strokeWidth={1.5} />
                        </button>
                      ) : null}
                    </div>
                  </td>
                </tr>
              );
            })}
            {filteredTickets.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-12 px-4 text-center text-sm text-[#737373]">
                  Nenhum chamado encontrado com os filtros selecionados.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div key={`cards-${scopeFilter}`} className="md:hidden space-y-3">
        {filteredTickets.map((ticket, idx) => {
          const allowDelete = canDeleteTicket(currentUser, ticket);
          return (
            <div
              key={ticket.id}
              style={{ ['--stagger-i' as string]: Math.min(idx, 7) }}
              className="odesk-row-enter rounded-xl bg-white border border-black/[0.08] p-4 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <ProtocolCode id={ticket.id} />
                <StatusIndicator statusId={ticket.statusId} />
              </div>
              <div>
                <Link
                  to={`/app/chamados/${ticket.id}`}
                  className="text-sm font-medium text-[#171717] hover:text-[#1D35B3]"
                >
                  {ticket.titulo}
                </Link>
                <p className="text-xs text-[#737373] mt-0.5">
                  {localMap.get(ticket.localId)} • {predioMap.get(ticket.predioId)}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-black/[0.06] text-xs text-[#525252]">
                <span>Resp.: {userMap.get(ticket.responsavelId) ?? '—'}</span>
                <span
                  className="font-medium"
                  style={{ color: PRIORITY_META[ticket.prioridade].color }}
                >
                  {PRIORITY_META[ticket.prioridade].label}
                </span>
                <span className="font-mono tabular-nums">{formatDate(ticket.createdAt)}</span>
              </div>
              <div className="flex items-center justify-end gap-2">
                <Link
                  to={`/app/chamados/${ticket.id}`}
                  className="h-8 px-3 rounded-lg bg-[#F4F4F5] text-xs font-medium text-[#171717] inline-flex items-center"
                >
                  Abrir detalhes
                </Link>
                {allowDelete ? (
                  <button
                    type="button"
                    onClick={() => setTicketToDelete(ticket.id)}
                    className="h-8 px-3 rounded-lg border border-[#FECACA] text-xs font-medium text-[#DC2626]"
                  >
                    Excluir
                  </button>
                ) : null}
              </div>
            </div>
          );
        })}
        {filteredTickets.length === 0 ? (
          <div className="rounded-xl bg-white border border-black/[0.08] p-8 text-center text-sm text-[#737373]">
            Nenhum chamado encontrado com os filtros selecionados.
          </div>
        ) : null}
      </div>

      <Modal
        open={ticketToDelete !== null}
        title="Confirmar exclusão do chamado"
        onClose={() => setTicketToDelete(null)}
        maxWidthClass="max-w-md"
      >
        <div className="space-y-4">
          <p className="text-sm text-[#525252]">
            Deseja excluir permanentemente o chamado{' '}
            <span className="font-mono text-[#171717]">
              {ticketToDelete !== null ? formatProtocol(ticketToDelete) : ''}
            </span>
            ? Esta ação não pode ser desfeita.
          </p>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setTicketToDelete(null)}
              className="h-9 px-4 rounded-lg border border-black/[0.1] bg-white hover:bg-[#F4F4F5] text-sm text-[#171717]"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={confirmDelete}
              className="h-9 px-4 rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] text-white text-sm font-medium"
            >
              Excluir chamado
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
