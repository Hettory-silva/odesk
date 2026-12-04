import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useOdesk } from '../context/OdeskContext';
import type { Prioridade } from '../types/odesk';

export function NewTicketPage() {
  const { db, currentUser, createTicket } = useOdesk();
  const navigate = useNavigate();

  const [titulo, setTitulo] = useState('');
  const [predioId, setPredioId] = useState('');
  const [localId, setLocalId] = useState('');
  const [objetoId, setObjetoId] = useState('');
  const [prioridade, setPrioridade] = useState<Prioridade>('media');
  const [descricao, setDescricao] = useState('');
  const [error, setError] = useState<string | null>(null);

  const locaisFiltrados = useMemo(
    () => (predioId ? db.locais.filter((l) => l.predioId === Number(predioId)) : []),
    [db.locais, predioId]
  );

  const selectedLocal = useMemo(
    () => (localId ? db.locais.find((l) => l.id === Number(localId)) ?? null : null),
    [db.locais, localId]
  );

  const objetosFiltrados = useMemo(
    () => (localId ? db.objetos.filter((o) => o.localId === Number(localId)) : []),
    [db.objetos, localId]
  );

  const responsavelAtribuido = useMemo(() => {
    if (!selectedLocal) return null;
    return db.users.find((u) => u.id === selectedLocal.responsavelId) ?? null;
  }, [db.users, selectedLocal]);

  const localSemObjetos = Boolean(selectedLocal && objetosFiltrados.length === 0);

  const handlePredioChange = (nextPredioId: string) => {
    setPredioId(nextPredioId);
    setLocalId('');
    setObjetoId('');
    setError(null);
  };

  const handleLocalChange = (nextLocalId: string) => {
    setLocalId(nextLocalId);
    setObjetoId('');
    setError(null);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    const result = createTicket({
      titulo,
      descricao,
      prioridade,
      predioId: Number(predioId),
      localId: Number(localId),
      objetoId: Number(objetoId),
    });
    if (!result.ok) {
      setError(result.error);
      return;
    }
    navigate(`/app/chamados/${result.data.id}`);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="space-y-2">
        <Link
          to="/app/chamados"
          className="inline-flex items-center gap-2 text-sm text-[#525252] hover:text-[#171717] transition-colors duration-150"
        >
          <ArrowLeft size={16} strokeWidth={1.5} />
          <span>Voltar para chamados</span>
        </Link>
        <h1 className="text-[28px] font-medium leading-[1.15] text-[#171717]">
          Abrir novo chamado
        </h1>
        <p className="text-sm text-[#525252]">
          Selecione o prédio, o local e o objeto afetado. O responsável pelo ambiente é atribuído automaticamente.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-xl bg-white border border-black/[0.08] p-6 space-y-5"
      >
        {error ? (
          <div
            role="alert"
            className="rounded-lg bg-[#FEF2F2] border border-[#FECACA] px-4 py-3 text-sm text-[#991B1B]"
          >
            {error}
          </div>
        ) : null}

        <div className="space-y-1.5">
          <label htmlFor="ticket-solicitante" className="block text-sm text-[#171717]">
            Solicitante
          </label>
          <input
            id="ticket-solicitante"
            type="text"
            readOnly
            value={
              currentUser
                ? `${currentUser.nome} ${currentUser.sobrenome} (RM ${currentUser.rm})`
                : ''
            }
            className="w-full h-10 px-3 rounded-lg bg-[#F4F4F5] border border-black/[0.08] text-sm text-[#525252]"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="ticket-titulo" className="block text-sm text-[#171717]">
            Título da ocorrência
          </label>
          <input
            id="ticket-titulo"
            type="text"
            required
            maxLength={80}
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            placeholder="Ex.: Projetor sem sinal HDMI"
            className="w-full h-10 px-3 rounded-lg bg-[#FAFAFA] border border-black/[0.12] text-sm text-[#171717] placeholder:text-[#737373] focus:bg-white focus:outline-none focus:border-[#1D35B3]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="ticket-predio" className="block text-sm text-[#171717]">
              Prédio
            </label>
            <select
              id="ticket-predio"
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
            <label htmlFor="ticket-local" className="block text-sm text-[#171717]">
              Local
            </label>
            <select
              id="ticket-local"
              required
              disabled={!predioId}
              value={localId}
              onChange={(e) => handleLocalChange(e.target.value)}
              className="w-full h-10 px-3 rounded-lg bg-[#FAFAFA] border border-black/[0.12] text-sm text-[#171717] disabled:bg-[#F4F4F5] disabled:text-[#737373] focus:bg-white focus:outline-none focus:border-[#1D35B3]"
            >
              <option value="">{predioId ? 'Selecionar local' : 'Escolha o prédio primeiro'}</option>
              {locaisFiltrados.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.nome}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="ticket-objeto" className="block text-sm text-[#171717]">
              Objeto
            </label>
            <select
              id="ticket-objeto"
              required
              disabled={!localId || localSemObjetos}
              value={objetoId}
              onChange={(e) => setObjetoId(e.target.value)}
              className="w-full h-10 px-3 rounded-lg bg-[#FAFAFA] border border-black/[0.12] text-sm text-[#171717] disabled:bg-[#F4F4F5] disabled:text-[#737373] focus:bg-white focus:outline-none focus:border-[#1D35B3]"
            >
              <option value="">
                {!localId
                  ? 'Escolha o local primeiro'
                  : localSemObjetos
                    ? 'Nenhum objeto neste local'
                    : 'Selecionar objeto'}
              </option>
              {objetosFiltrados.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.nome}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="ticket-prioridade" className="block text-sm text-[#171717]">
              Prioridade
            </label>
            <select
              id="ticket-prioridade"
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
        </div>

        {responsavelAtribuido ? (
          <div
            key={responsavelAtribuido.id}
            data-testid="auto-responsavel"
            className="odesk-row-enter rounded-lg bg-[#FAFAFA] border border-black/[0.08] px-4 py-3 flex items-center justify-between gap-3"
          >
            <div className="text-xs">
              <div className="text-[#737373]">Responsável atribuído automaticamente</div>
              <div className="text-sm font-medium text-[#171717] mt-0.5">
                {responsavelAtribuido.nome} {responsavelAtribuido.sobrenome}
              </div>
            </div>
            <span className="font-mono text-xs text-[#525252]">
              RM {responsavelAtribuido.rm}
            </span>
          </div>
        ) : null}

        {localSemObjetos ? (
          <div
            role="alert"
            className="rounded-lg bg-[#FFFBEB] border border-[#FDE68A] px-4 py-3 text-sm text-[#92400E]"
          >
            Este local ainda não possui objetos cadastrados. Peça a um administrador para cadastrar os itens em Infraestrutura antes de abrir o chamado.
          </div>
        ) : null}

        <div className="space-y-1.5">
          <label htmlFor="ticket-descricao" className="block text-sm text-[#171717]">
            Descrição detalhada
          </label>
          <textarea
            id="ticket-descricao"
            required
            rows={4}
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
            placeholder="Descreva o problema encontrado, posição exata e qualquer detalhe que ajude no reparo"
            className="w-full p-3 rounded-lg bg-[#FAFAFA] border border-black/[0.12] text-sm text-[#171717] placeholder:text-[#737373] focus:bg-white focus:outline-none focus:border-[#1D35B3]"
          />
        </div>

        <div className="flex items-center justify-end gap-3 pt-2 border-t border-black/[0.08]">
          <Link
            to="/app/chamados"
            className="h-10 px-4 rounded-lg border border-black/[0.1] bg-white hover:bg-[#F4F4F5] text-sm text-[#171717] inline-flex items-center transition-colors duration-150"
          >
            Cancelar
          </Link>
          <button
            type="submit"
            disabled={localSemObjetos}
            className="h-10 px-5 rounded-lg bg-[#1D35B3] hover:bg-[#16298E] disabled:opacity-45 disabled:cursor-not-allowed text-white text-sm font-medium transition-colors duration-150"
          >
            Registrar chamado
          </button>
        </div>
      </form>
    </div>
  );
}
