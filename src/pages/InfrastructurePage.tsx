import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { Navigate } from 'react-router-dom';
import { Pencil, Trash2 } from 'lucide-react';
import { useOdesk } from '../context/OdeskContext';
import { canManageInfrastructure } from '../store/domain';

type InfraTab = 'predios' | 'locais' | 'objetos';

export function InfrastructurePage() {
  const {
    db,
    currentUser,
    createPredio,
    updatePredio,
    deletePredio,
    createLocal,
    updateLocal,
    deleteLocal,
    createObjeto,
    updateObjeto,
    deleteObjeto,
  } = useOdesk();

  const [tab, setTab] = useState<InfraTab>('predios');
  const [error, setError] = useState<string | null>(null);

  // Prédio state
  const [predioNome, setPredioNome] = useState('');
  const [editingPredioId, setEditingPredioId] = useState<number | null>(null);

  // Local state
  const [localNome, setLocalNome] = useState('');
  const [localPredioId, setLocalPredioId] = useState<string>(String(db.predios[0]?.id ?? ''));
  const [localRespId, setLocalRespId] = useState<string>(
    String(db.users.find((u) => u.nivel === 8)?.id ?? db.users[0]?.id ?? '')
  );
  const [editingLocalId, setEditingLocalId] = useState<number | null>(null);

  // Objeto state
  const [objetoNome, setObjetoNome] = useState('');
  const [objetoLocalId, setObjetoLocalId] = useState<string>(String(db.locais[0]?.id ?? ''));
  const [editingObjetoId, setEditingObjetoId] = useState<number | null>(null);

  const responsaveis = useMemo(() => db.users.filter((u) => u.nivel >= 8), [db.users]);

  useEffect(() => {
    if (!db.predios.some((p) => String(p.id) === localPredioId)) {
      setLocalPredioId(String(db.predios[0]?.id ?? ''));
    }
  }, [db.predios, localPredioId]);

  useEffect(() => {
    if (!responsaveis.some((u) => String(u.id) === localRespId)) {
      setLocalRespId(String(responsaveis[0]?.id ?? ''));
    }
  }, [responsaveis, localRespId]);

  useEffect(() => {
    if (!db.locais.some((l) => String(l.id) === objetoLocalId)) {
      setObjetoLocalId(String(db.locais[0]?.id ?? ''));
    }
  }, [db.locais, objetoLocalId]);

  if (!canManageInfrastructure(currentUser)) {
    return <Navigate to="/app/dashboard" replace />;
  }

  const handleSavePredio = (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    const res = editingPredioId
      ? updatePredio(editingPredioId, predioNome)
      : createPredio(predioNome);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setPredioNome('');
    setEditingPredioId(null);
  };

  const handleDeletePredio = (id: number) => {
    setError(null);
    const res = deletePredio(id);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    if (editingPredioId === id) {
      setEditingPredioId(null);
      setPredioNome('');
    }
  };

  const handleSaveLocal = (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    const payload = {
      nome: localNome,
      predioId: Number(localPredioId),
      responsavelId: Number(localRespId),
    };
    const res = editingLocalId ? updateLocal(editingLocalId, payload) : createLocal(payload);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setLocalNome('');
    setEditingLocalId(null);
  };

  const handleDeleteLocal = (id: number) => {
    setError(null);
    const res = deleteLocal(id);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    if (editingLocalId === id) {
      setEditingLocalId(null);
      setLocalNome('');
    }
  };

  const handleSaveObjeto = (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    const payload = { nome: objetoNome, localId: Number(objetoLocalId) };
    const res = editingObjetoId ? updateObjeto(editingObjetoId, payload) : createObjeto(payload);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setObjetoNome('');
    setEditingObjetoId(null);
  };

  const handleDeleteObjeto = (id: number) => {
    setError(null);
    const res = deleteObjeto(id);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    if (editingObjetoId === id) {
      setEditingObjetoId(null);
      setObjetoNome('');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[28px] font-medium leading-[1.15] text-[#171717]">Infraestrutura</h1>
        <p className="text-sm text-[#525252] mt-1">
          Gerencie prédios, locais com seus responsáveis automáticos e objetos disponíveis nos chamados.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-black/[0.08] pb-3">
        {(
          [
            { key: 'predios', label: 'Prédios', count: db.predios.length },
            { key: 'locais', label: 'Locais', count: db.locais.length },
            { key: 'objetos', label: 'Objetos', count: db.objetos.length },
          ] as const
        ).map((item) => {
          const active = tab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => {
                setTab(item.key);
                setError(null);
              }}
              className={`h-9 px-3.5 rounded-lg text-sm font-medium inline-flex items-center gap-2 transition-colors duration-150 ${
                active
                  ? 'bg-[#171717] text-white'
                  : 'bg-[#F4F4F5] text-[#525252] hover:text-[#171717]'
              }`}
            >
              <span>{item.label}</span>
              <span
                className={`font-mono text-xs tabular-nums ${
                  active ? 'text-white/75' : 'text-[#737373]'
                }`}
              >
                {item.count}
              </span>
            </button>
          );
        })}
      </div>

      {error ? (
        <div
          role="alert"
          className="rounded-lg bg-[#FEF2F2] border border-[#FECACA] px-4 py-3 text-sm text-[#991B1B]"
        >
          {error}
        </div>
      ) : null}

      {/* PRÉDIOS */}
      {tab === 'predios' ? (
        <div key="predios" className="odesk-page-enter grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleSavePredio}
            className="lg:col-span-4 rounded-xl bg-white border border-black/[0.08] p-5 space-y-4"
          >
            <h2 className="text-sm font-medium text-[#171717]">
              {editingPredioId ? 'Editar prédio' : 'Novo prédio'}
            </h2>
            <div className="space-y-1.5">
              <label htmlFor="infra-predio-nome" className="block text-sm text-[#171717]">
                Nome do prédio
              </label>
              <input
                id="infra-predio-nome"
                type="text"
                required
                value={predioNome}
                onChange={(e) => setPredioNome(e.target.value)}
                placeholder="Ex.: Bloco Laboratórios"
                className="w-full h-10 px-3 rounded-lg bg-[#FAFAFA] border border-black/[0.12] text-sm focus:bg-white focus:outline-none focus:border-[#1D35B3]"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="h-9 px-4 rounded-lg bg-[#1D35B3] hover:bg-[#16298E] text-white text-sm font-medium"
              >
                {editingPredioId ? 'Salvar prédio' : 'Adicionar prédio'}
              </button>
              {editingPredioId ? (
                <button
                  type="button"
                  onClick={() => {
                    setEditingPredioId(null);
                    setPredioNome('');
                  }}
                  className="h-9 px-3 rounded-lg border border-black/[0.1] text-sm"
                >
                  Cancelar
                </button>
              ) : null}
            </div>
          </form>

          <div className="lg:col-span-8 rounded-xl bg-white border border-black/[0.08] overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#FAFAFA] border-b border-black/[0.08] text-xs font-medium text-[#525252]">
                  <th className="py-3 px-4 font-medium">Nome</th>
                  <th className="py-3 px-4 font-medium">Locais</th>
                  <th className="py-3 px-4 font-medium text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.06] text-sm">
                {db.predios.map((p) => {
                  const locaisCount = db.locais.filter((l) => l.predioId === p.id).length;
                  return (
                    <tr key={p.id} className="hover:bg-[#FAFAFA]">
                      <td className="py-3 px-4 font-medium text-[#171717]">{p.nome}</td>
                      <td className="py-3 px-4 font-mono text-xs tabular-nums text-[#525252]">
                        {locaisCount}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingPredioId(p.id);
                              setPredioNome(p.nome);
                            }}
                            aria-label={`Editar prédio ${p.nome}`}
                            className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-[#525252] hover:bg-[#F4F4F5]"
                          >
                            <Pencil size={15} strokeWidth={1.5} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeletePredio(p.id)}
                            aria-label={`Excluir prédio ${p.nome}`}
                            className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-[#525252] hover:bg-[#FEF2F2] hover:text-[#DC2626]"
                          >
                            <Trash2 size={15} strokeWidth={1.5} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {/* LOCAIS */}
      {tab === 'locais' ? (
        <div key="locais" className="odesk-page-enter grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleSaveLocal}
            className="lg:col-span-4 rounded-xl bg-white border border-black/[0.08] p-5 space-y-4"
          >
            <h2 className="text-sm font-medium text-[#171717]">
              {editingLocalId ? 'Editar local' : 'Novo local'}
            </h2>
            <div className="space-y-1.5">
              <label htmlFor="infra-local-nome" className="block text-sm text-[#171717]">
                Nome do local
              </label>
              <input
                id="infra-local-nome"
                type="text"
                required
                value={localNome}
                onChange={(e) => setLocalNome(e.target.value)}
                placeholder="Ex.: Sala 08"
                className="w-full h-10 px-3 rounded-lg bg-[#FAFAFA] border border-black/[0.12] text-sm focus:bg-white focus:outline-none focus:border-[#1D35B3]"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="infra-local-predio" className="block text-sm text-[#171717]">
                Prédio
              </label>
              <select
                id="infra-local-predio"
                value={localPredioId}
                onChange={(e) => setLocalPredioId(e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-[#FAFAFA] border border-black/[0.12] text-sm"
              >
                {db.predios.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nome}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label htmlFor="infra-local-resp" className="block text-sm text-[#171717]">
                Responsável automático
              </label>
              <select
                id="infra-local-resp"
                value={localRespId}
                onChange={(e) => setLocalRespId(e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-[#FAFAFA] border border-black/[0.12] text-sm"
              >
                {responsaveis.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.nome} {u.sobrenome}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="h-9 px-4 rounded-lg bg-[#1D35B3] hover:bg-[#16298E] text-white text-sm font-medium"
              >
                {editingLocalId ? 'Salvar local' : 'Adicionar local'}
              </button>
              {editingLocalId ? (
                <button
                  type="button"
                  onClick={() => {
                    setEditingLocalId(null);
                    setLocalNome('');
                  }}
                  className="h-9 px-3 rounded-lg border border-black/[0.1] text-sm"
                >
                  Cancelar
                </button>
              ) : null}
            </div>
          </form>

          <div className="lg:col-span-8 rounded-xl bg-white border border-black/[0.08] overflow-hidden">
            <table className="w-full table-fixed text-left border-collapse">
              <thead>
                <tr className="bg-[#FAFAFA] border-b border-black/[0.08] text-xs font-medium text-[#525252]">
                  <th className="py-3 px-4 font-medium">Local</th>
                  <th className="hidden sm:table-cell py-3 px-4 font-medium w-[190px]">Prédio</th>
                  <th className="py-3 px-4 font-medium w-[150px]">Responsável</th>
                  <th className="py-3 px-4 font-medium text-right w-[88px]">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.06] text-sm">
                {db.locais.map((l) => {
                  const predio = db.predios.find((p) => p.id === l.predioId);
                  const resp = db.users.find((u) => u.id === l.responsavelId);
                  return (
                    <tr key={l.id} className="hover:bg-[#FAFAFA]">
                      <td className="py-3 px-4 font-medium text-[#171717] min-w-0">
                        <div className="truncate">{l.nome}</div>
                        <div className="sm:hidden text-xs text-[#737373] truncate mt-0.5">
                          {predio?.nome ?? '—'}
                        </div>
                      </td>
                      <td className="hidden sm:table-cell py-3 px-4 text-[#525252] truncate">
                        {predio?.nome ?? '—'}
                      </td>
                      <td className="py-3 px-4 text-[#525252] truncate">
                        {resp ? `${resp.nome} ${resp.sobrenome}` : '—'}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingLocalId(l.id);
                              setLocalNome(l.nome);
                              setLocalPredioId(String(l.predioId));
                              setLocalRespId(String(l.responsavelId));
                            }}
                            aria-label={`Editar local ${l.nome}`}
                            className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-[#525252] hover:bg-[#F4F4F5]"
                          >
                            <Pencil size={15} strokeWidth={1.5} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteLocal(l.id)}
                            aria-label={`Excluir local ${l.nome}`}
                            className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-[#525252] hover:bg-[#FEF2F2] hover:text-[#DC2626]"
                          >
                            <Trash2 size={15} strokeWidth={1.5} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {/* OBJETOS */}
      {tab === 'objetos' ? (
        <div key="objetos" className="odesk-page-enter grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleSaveObjeto}
            className="lg:col-span-4 rounded-xl bg-white border border-black/[0.08] p-5 space-y-4"
          >
            <h2 className="text-sm font-medium text-[#171717]">
              {editingObjetoId ? 'Editar objeto' : 'Novo objeto'}
            </h2>
            <div className="space-y-1.5">
              <label htmlFor="infra-objeto-nome" className="block text-sm text-[#171717]">
                Nome do objeto
              </label>
              <input
                id="infra-objeto-nome"
                type="text"
                required
                value={objetoNome}
                onChange={(e) => setObjetoNome(e.target.value)}
                placeholder="Ex.: Quadro de energia"
                className="w-full h-10 px-3 rounded-lg bg-[#FAFAFA] border border-black/[0.12] text-sm focus:bg-white focus:outline-none focus:border-[#1D35B3]"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="infra-objeto-local" className="block text-sm text-[#171717]">
                Local vinculado
              </label>
              <select
                id="infra-objeto-local"
                value={objetoLocalId}
                onChange={(e) => setObjetoLocalId(e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-[#FAFAFA] border border-black/[0.12] text-sm"
              >
                {db.locais.map((l) => {
                  const predio = db.predios.find((p) => p.id === l.predioId);
                  return (
                    <option key={l.id} value={l.id}>
                      {l.nome} ({predio?.nome ?? 'Prédio'})
                    </option>
                  );
                })}
              </select>
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="h-9 px-4 rounded-lg bg-[#1D35B3] hover:bg-[#16298E] text-white text-sm font-medium"
              >
                {editingObjetoId ? 'Salvar objeto' : 'Adicionar objeto'}
              </button>
              {editingObjetoId ? (
                <button
                  type="button"
                  onClick={() => {
                    setEditingObjetoId(null);
                    setObjetoNome('');
                  }}
                  className="h-9 px-3 rounded-lg border border-black/[0.1] text-sm"
                >
                  Cancelar
                </button>
              ) : null}
            </div>
          </form>

          <div className="lg:col-span-8 rounded-xl bg-white border border-black/[0.08] overflow-hidden">
            <table className="w-full table-fixed text-left border-collapse">
              <thead>
                <tr className="bg-[#FAFAFA] border-b border-black/[0.08] text-xs font-medium text-[#525252]">
                  <th className="py-3 px-4 font-medium">Objeto</th>
                  <th className="py-3 px-4 font-medium w-[190px]">Local</th>
                  <th className="py-3 px-4 font-medium text-right w-[88px]">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.06] text-sm">
                {db.objetos.map((o) => {
                  const local = db.locais.find((l) => l.id === o.localId);
                  return (
                    <tr key={o.id} className="hover:bg-[#FAFAFA]">
                      <td className="py-3 px-4 font-medium text-[#171717] truncate">{o.nome}</td>
                      <td className="py-3 px-4 text-[#525252] truncate">{local?.nome ?? '—'}</td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingObjetoId(o.id);
                              setObjetoNome(o.nome);
                              setObjetoLocalId(String(o.localId));
                            }}
                            aria-label={`Editar objeto ${o.nome}`}
                            className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-[#525252] hover:bg-[#F4F4F5]"
                          >
                            <Pencil size={15} strokeWidth={1.5} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteObjeto(o.id)}
                            aria-label={`Excluir objeto ${o.nome}`}
                            className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-[#525252] hover:bg-[#FEF2F2] hover:text-[#DC2626]"
                          >
                            <Trash2 size={15} strokeWidth={1.5} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}
    </div>
  );
}
