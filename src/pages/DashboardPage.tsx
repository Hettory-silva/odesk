import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Plus } from 'lucide-react';
import { useOdesk } from '../context/OdeskContext';
import { getDashboardMetrics, getTicketTimelineSeries } from '../store/domain';
import { ProtocolCode } from '../components/ui/ProtocolCode';
import { StatusIndicator } from '../components/ui/StatusIndicator';
import { TicketsLineChart } from '../components/dashboard/TicketsLineChart';
import { formatDate, STATUS_META } from '../utils/format';

type ChartMode = 'predios' | 'evolucao';

export function DashboardPage() {
  const { db, currentUser } = useOdesk();
  const [chartMode, setChartMode] = useState<ChartMode>('predios');
  const metrics = getDashboardMetrics(db);
  const timelineSeries = useMemo(() => getTicketTimelineSeries(db), [db]);

  const emAbertoAtivo = metrics.emAnalise + metrics.emAndamento;
  const maxPorPredio = Math.max(1, ...metrics.porPredio.map((p) => p.total));
  const recentTickets = [...db.ocorrencias]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 6);

  const meusCount = currentUser
    ? db.ocorrencias.filter(
        (o) => o.criadoPorId === currentUser.id || o.responsavelId === currentUser.id
      ).length
    : 0;

  const getLocalName = (localId: number) =>
    db.locais.find((l) => l.id === localId)?.nome ?? '—';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-medium leading-[1.15] text-[#171717]">
            Painel de controle
          </h1>
          <p className="text-sm text-[#525252] mt-1">
            Resumo das ocorrências registradas em {db.predios.length} unidades • {meusCount} sob seu acompanhamento
          </p>
        </div>
        <Link
          to="/app/chamados/novo"
          className="h-9 px-4 rounded-lg bg-[#1D35B3] hover:bg-[#16298E] text-white text-sm font-medium inline-flex items-center gap-2 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D35B3]"
        >
          <Plus size={16} strokeWidth={1.5} />
          <span>Novo chamado</span>
        </Link>
      </div>

      {/* 4 Compact Stat Cards — Numbers Only */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div
          style={{ ['--stagger-i' as string]: 0 }}
          className="odesk-stagger rounded-xl bg-white border border-black/[0.08] p-5"
        >
          <div className="text-[13px] font-medium text-[#525252]">Total de chamados</div>
          <div
            data-testid="kpi-total"
            style={{ fontFamily: 'var(--font-display)' }}
            className="text-[32px] font-semibold tracking-[-0.03em] leading-none tabular-nums text-[#171717] mt-3"
          >
            {metrics.total}
          </div>
          <div className="text-xs text-[#737373] mt-2">
            {db.locais.length} locais cadastrados
          </div>
        </div>

        <div
          style={{ ['--stagger-i' as string]: 1 }}
          className="odesk-stagger rounded-xl bg-white border border-black/[0.08] p-5"
        >
          <div className="text-[13px] font-medium text-[#525252]">Pendentes</div>
          <div
            data-testid="kpi-pendentes"
            style={{ fontFamily: 'var(--font-display)' }}
            className="text-[32px] font-semibold tracking-[-0.03em] leading-none tabular-nums text-[#171717] mt-3"
          >
            {metrics.pendentes}
          </div>
          <div className="text-xs text-[#737373] mt-2">Aguardando primeira análise</div>
        </div>

        <div
          style={{ ['--stagger-i' as string]: 2 }}
          className="odesk-stagger rounded-xl bg-white border border-black/[0.08] p-5"
        >
          <div className="text-[13px] font-medium text-[#525252]">Em análise e andamento</div>
          <div
            data-testid="kpi-andamento"
            style={{ fontFamily: 'var(--font-display)' }}
            className="text-[32px] font-semibold tracking-[-0.03em] leading-none tabular-nums text-[#171717] mt-3"
          >
            {emAbertoAtivo}
          </div>
          <div className="text-xs text-[#737373] mt-2 tabular-nums">
            {metrics.emAnalise} em análise • {metrics.emAndamento} em execução
          </div>
        </div>

        <div
          style={{ ['--stagger-i' as string]: 3 }}
          className="odesk-stagger rounded-xl bg-white border border-black/[0.08] p-5"
        >
          <div className="text-[13px] font-medium text-[#525252]">Concluídos</div>
          <div
            data-testid="kpi-concluidas"
            style={{ fontFamily: 'var(--font-display)' }}
            className="text-[32px] font-semibold tracking-[-0.03em] leading-none tabular-nums text-[#171717] mt-3"
          >
            {metrics.concluidas}
          </div>
          <div className="text-xs text-[#737373] mt-2 tabular-nums">
            {metrics.taxaResolucao}% de taxa de resolução
          </div>
        </div>
      </div>

      {/* Asymmetric 2/3 Primary Chart + 1/3 Recent Queue */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-8 rounded-xl bg-white border border-black/[0.08] p-6 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-medium text-[#171717]">
                {chartMode === 'predios'
                  ? 'Volume de chamados por prédio'
                  : 'Evolução de chamados no período'}
              </h2>
              <p className="text-xs text-[#737373] mt-0.5">
                {chartMode === 'predios'
                  ? 'Distribuição segmentada por etapa de atendimento'
                  : 'Curva acumulada de chamados abertos e concluídos'}
              </p>
            </div>

            <div className="inline-flex items-center rounded-lg bg-[#F4F4F5] p-1 border border-black/[0.06]">
              <button
                type="button"
                onClick={() => setChartMode('predios')}
                className={`h-7 px-3 rounded-md text-xs font-medium ${
                  chartMode === 'predios'
                    ? 'bg-white text-[#171717] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                    : 'text-[#525252] hover:text-[#171717]'
                }`}
              >
                Por prédio
              </button>
              <button
                type="button"
                onClick={() => setChartMode('evolucao')}
                className={`h-7 px-3 rounded-md text-xs font-medium ${
                  chartMode === 'evolucao'
                    ? 'bg-white text-[#171717] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                    : 'text-[#525252] hover:text-[#171717]'
                }`}
              >
                Evolução
              </button>
            </div>
          </div>

          {chartMode === 'predios' ? (
            <div key="predios" className="odesk-page-enter space-y-5">
              <div className="flex flex-wrap items-center gap-4 text-xs text-[#525252]">
                {([1, 2, 3, 4] as const).map((statusId) => (
                  <span key={statusId} className="inline-flex items-center gap-1.5">
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: STATUS_META[statusId].dotColor }}
                      aria-hidden="true"
                    />
                    <span>{STATUS_META[statusId].label}</span>
                  </span>
                ))}
              </div>

              <div className="space-y-5 pt-1">
                {metrics.porPredio.map((item, idx) => {
                  const barWidthPct = Math.round((item.total / maxPorPredio) * 100);
                  const seg = (count: number) =>
                    item.total === 0 ? 0 : (count / item.total) * 100;

                  return (
                    <div key={item.predioId} className="space-y-2">
                      <div className="flex items-baseline justify-between gap-3 text-sm">
                        <span className="font-medium text-[#171717] truncate">
                          {item.predioNome}
                        </span>
                        <span className="font-mono text-xs tabular-nums text-[#525252] shrink-0">
                          {item.total} {item.total === 1 ? 'chamado' : 'chamados'}
                        </span>
                      </div>

                      <div className="h-7 w-full rounded-md bg-[#F4F4F5] p-1 flex items-center">
                        {item.total > 0 ? (
                          <div
                            className="h-full rounded-[4px] overflow-hidden flex odesk-bar-enter"
                            style={{
                              width: `${Math.max(barWidthPct, 8)}%`,
                              ['--stagger-i' as string]: idx,
                            }}
                            aria-label={`${item.predioNome}: ${item.total} chamados`}
                          >
                            {item.pendentes > 0 ? (
                              <div
                                style={{
                                  width: `${seg(item.pendentes)}%`,
                                  backgroundColor: STATUS_META[1].dotColor,
                                }}
                                title={`Pendente: ${item.pendentes}`}
                              />
                            ) : null}
                            {item.emAnalise > 0 ? (
                              <div
                                style={{
                                  width: `${seg(item.emAnalise)}%`,
                                  backgroundColor: STATUS_META[2].dotColor,
                                }}
                                title={`Em análise: ${item.emAnalise}`}
                              />
                            ) : null}
                            {item.emAndamento > 0 ? (
                              <div
                                style={{
                                  width: `${seg(item.emAndamento)}%`,
                                  backgroundColor: STATUS_META[3].dotColor,
                                }}
                                title={`Em andamento: ${item.emAndamento}`}
                              />
                            ) : null}
                            {item.concluidas > 0 ? (
                              <div
                                style={{
                                  width: `${seg(item.concluidas)}%`,
                                  backgroundColor: STATUS_META[4].dotColor,
                                }}
                                title={`Concluída: ${item.concluidas}`}
                              />
                            ) : null}
                          </div>
                        ) : null}
                      </div>

                      <div className="flex flex-wrap gap-x-5 gap-y-1 font-mono text-xs tabular-nums text-[#737373]">
                        <span>Pendente: {item.pendentes}</span>
                        <span>Análise: {item.emAnalise}</span>
                        <span>Andamento: {item.emAndamento}</span>
                        <span>Concluída: {item.concluidas}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div key="evolucao" className="odesk-page-enter">
              <TicketsLineChart series={timelineSeries} />
            </div>
          )}

          <div className="pt-4 border-t border-black/[0.08] grid grid-cols-2 sm:grid-cols-4 gap-3">
            {([1, 2, 3, 4] as const).map((statusId) => {
              const count =
                statusId === 1
                  ? metrics.pendentes
                  : statusId === 2
                    ? metrics.emAnalise
                    : statusId === 3
                      ? metrics.emAndamento
                      : metrics.concluidas;
              return (
                <Link
                  key={statusId}
                  to={`/app/chamados?status=${statusId}`}
                  className="rounded-lg bg-[#FAFAFA] hover:bg-[#F4F4F5] border border-black/[0.06] px-3 py-2.5 flex items-center justify-between transition-colors duration-150"
                >
                  <StatusIndicator statusId={statusId} />
                  <span className="font-mono text-xs tabular-nums text-[#525252]">{count}</span>
                </Link>
              );
            })}
          </div>
        </section>

        <section className="lg:col-span-4 rounded-xl bg-white border border-black/[0.08] overflow-hidden">
          <div className="px-5 py-4 border-b border-black/[0.08] flex items-center justify-between">
            <h2 className="text-base font-medium text-[#171717]">Chamados recentes</h2>
            <Link
              to="/app/chamados"
              className="text-xs font-medium text-[#1D35B3] hover:text-[#16298E] inline-flex items-center gap-1 transition-colors duration-150"
            >
              <span>Ver todos</span>
              <ArrowRight size={14} strokeWidth={1.5} />
            </Link>
          </div>

          <div className="divide-y divide-black/[0.06]">
            {recentTickets.map((ticket) => (
              <Link
                key={ticket.id}
                to={`/app/chamados/${ticket.id}`}
                className="block px-5 py-3.5 hover:bg-[#FAFAFA] transition-colors duration-150"
              >
                <div className="flex items-center justify-between gap-2">
                  <ProtocolCode id={ticket.id} statusId={ticket.statusId} />
                  <span className="font-mono text-xs tabular-nums text-[#737373]">
                    {formatDate(ticket.createdAt)}
                  </span>
                </div>
                <div className="text-sm font-medium text-[#171717] mt-1 truncate">
                  {ticket.titulo}
                </div>
                <div className="text-xs text-[#737373] mt-0.5 truncate">
                  {getLocalName(ticket.localId)}
                </div>
              </Link>
            ))}
            {recentTickets.length === 0 ? (
              <div className="px-5 py-8 text-center text-sm text-[#737373]">
                Nenhum chamado registrado.
              </div>
            ) : null}
          </div>
        </section>
      </div>
    </div>
  );
}
