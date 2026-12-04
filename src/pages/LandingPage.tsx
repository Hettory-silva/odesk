import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useOdesk } from '../context/OdeskContext';
import { OdeskLogo } from '../components/ui/OdeskLogo';
import { ProtocolCode } from '../components/ui/ProtocolCode';
import { StatusIndicator } from '../components/ui/StatusIndicator';
import { formatDate } from '../utils/format';

export function LandingPage() {
  const { db, currentUser } = useOdesk();

  const featuredTicket = db.ocorrencias[1] ?? db.ocorrencias[0];
  const recentTickets = db.ocorrencias.slice(0, 4);

  const getLocalName = (localId: number) =>
    db.locais.find((l) => l.id === localId)?.nome ?? 'Local não informado';
  const getPredioName = (predioId: number) =>
    db.predios.find((p) => p.id === predioId)?.nome ?? 'Prédio não informado';
  const getObjetoName = (objetoId: number) =>
    db.objetos.find((o) => o.id === objetoId)?.nome ?? 'Objeto';
  const getUserName = (userId: number) => {
    const u = db.users.find((item) => item.id === userId);
    return u ? `${u.nome} ${u.sobrenome}` : 'Não atribuído';
  };

  return (
    <div className="min-h-screen bg-[#F5F7FA] text-[#171717]">
      <header className="sticky top-0 z-20 h-16 bg-[#F5F7FA]/95 backdrop-blur border-b border-black/[0.08]">
        <div className="max-w-[1200px] mx-auto h-full px-6 flex items-center justify-between gap-6">
          <Link to="/" className="focus-visible:outline-2 focus-visible:outline-[#1D35B3] rounded-md">
            <OdeskLogo />
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm text-[#525252]" aria-label="Principal">
            <a href="#como-funciona" className="hover:text-[#171717] transition-colors duration-150">
              Como funciona
            </a>
            <a href="#recursos" className="hover:text-[#171717] transition-colors duration-150">
              Recursos
            </a>
            <a href="#sobre" className="hover:text-[#171717] transition-colors duration-150">
              Sobre
            </a>
          </nav>

          <div className="flex items-center gap-4">
            <Link
              to={currentUser ? '/app/dashboard' : '/login'}
              className="text-sm text-[#525252] hover:text-[#171717] transition-colors duration-150"
            >
              {currentUser ? 'Ir ao painel' : 'Entrar'}
            </Link>
            <Link
              to={currentUser ? '/app/chamados/novo' : '/login'}
              className="h-9 px-4 rounded-lg bg-[#1D35B3] hover:bg-[#16298E] text-white text-sm font-medium inline-flex items-center gap-2 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D35B3]"
            >
              <span>{currentUser ? 'Abrir chamado' : 'Acessar sistema'}</span>
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section className="max-w-[1200px] mx-auto px-6 pt-16 pb-20 lg:pt-24 lg:pb-24 odesk-page-enter">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-5 space-y-6">
              <p className="font-mono text-xs text-[#525252]">
                Manutenção predial • Etec e Fatec
              </p>
              <h1 className="text-[36px] lg:text-[48px] font-medium leading-[1.08] tracking-[-0.02em] text-[#171717]">
                Ocorrências prediais encaminhadas direto ao responsável
              </h1>
              <p className="text-[17px] leading-[1.6] text-[#525252] max-w-[34rem]">
                O usuário registra o problema selecionando prédio, local e objeto. O O-Desk identifica o responsável daquela sala automaticamente e mantém todo o histórico até a conclusão.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  to={currentUser ? '/app/dashboard' : '/login'}
                  className="h-11 px-5 rounded-lg bg-[#1D35B3] hover:bg-[#16298E] text-white text-sm font-medium inline-flex items-center gap-2 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D35B3]"
                >
                  <span>Entrar no sistema</span>
                  <ArrowRight size={16} strokeWidth={1.5} />
                </Link>
                <a
                  href="#como-funciona"
                  className="h-11 px-5 rounded-lg bg-white border border-black/[0.1] hover:bg-[#F4F4F5] text-[#171717] text-sm font-medium inline-flex items-center transition-colors duration-150"
                >
                  Como funciona
                </a>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-2xl bg-white border border-black/[0.08] shadow-[0_8px_24px_rgba(0,0,0,0.06)] overflow-hidden">
                {featuredTicket ? (
                  <div className="p-6 border-b border-black/[0.08]">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-black/[0.08]">
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-xs text-[#737373]">Ordem de serviço</span>
                        <ProtocolCode id={featuredTicket.id} statusId={featuredTicket.statusId} />
                      </div>
                      <StatusIndicator statusId={featuredTicket.statusId} />
                    </div>

                    <div className="pt-4 space-y-4">
                      <div>
                        <h2 className="text-base font-medium text-[#171717]">
                          {featuredTicket.titulo}
                        </h2>
                        <p className="text-sm text-[#525252] mt-1 leading-relaxed">
                          {featuredTicket.descricao}
                        </p>
                      </div>

                      <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2 text-xs">
                        <div>
                          <dt className="text-[#737373]">Prédio</dt>
                          <dd className="text-[#171717] font-medium mt-0.5 truncate">
                            {getPredioName(featuredTicket.predioId)}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-[#737373]">Local</dt>
                          <dd className="text-[#171717] font-medium mt-0.5 truncate">
                            {getLocalName(featuredTicket.localId)}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-[#737373]">Objeto</dt>
                          <dd className="text-[#171717] font-medium mt-0.5 truncate">
                            {getObjetoName(featuredTicket.objetoId)}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-[#737373]">Responsável</dt>
                          <dd className="text-[#171717] font-medium mt-0.5 truncate">
                            {getUserName(featuredTicket.responsavelId)}
                          </dd>
                        </div>
                      </dl>
                    </div>
                  </div>
                ) : null}

                <div className="bg-[#FAFAFA] px-6 py-4">
                  <div className="flex items-center justify-between text-xs text-[#737373] pb-3">
                    <span>Fila operacional recente</span>
                    <span className="font-mono tabular-nums">{db.ocorrencias.length} registros</span>
                  </div>
                  <div className="divide-y divide-black/[0.06]">
                    {recentTickets.map((ticket) => (
                      <div
                        key={ticket.id}
                        className="py-2.5 flex items-center justify-between gap-4 text-[13px]"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <ProtocolCode id={ticket.id} statusId={ticket.statusId} />
                          <span className="text-[#171717] truncate">{ticket.titulo}</span>
                        </div>
                        <div className="hidden sm:flex items-center gap-4 shrink-0 text-xs text-[#737373]">
                          <span>{getLocalName(ticket.localId)}</span>
                          <span className="font-mono tabular-nums">{formatDate(ticket.createdAt)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="como-funciona" className="border-t border-black/[0.08] bg-white">
          <div className="max-w-[1200px] mx-auto px-6 py-20">
            <div className="max-w-xl space-y-2 mb-12">
              <p className="font-mono text-xs text-[#737373]">Fluxo de atendimento</p>
              <h2 className="text-[28px] font-medium leading-[1.2] text-[#171717]">
                Três etapas do aviso até o reparo concluído
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="pt-5 border-t border-black/[0.08] space-y-2">
                <span className="font-mono text-xs text-[#1D35B3]">01</span>
                <h3 className="text-base font-medium text-[#171717]">Registro em cascata</h3>
                <p className="text-sm text-[#525252] leading-relaxed">
                  Escolha o prédio, a sala e o item com defeito. Os campos filtram entre si para evitar registros ambíguos.
                </p>
              </div>
              <div className="pt-5 border-t border-black/[0.08] space-y-2">
                <span className="font-mono text-xs text-[#1D35B3]">02</span>
                <h3 className="text-base font-medium text-[#171717]">Atribuição automática</h3>
                <p className="text-sm text-[#525252] leading-relaxed">
                  Cada local possui um responsável cadastrado. O chamado entra direto na fila de quem resolve aquele ambiente.
                </p>
              </div>
              <div className="pt-5 border-t border-black/[0.08] space-y-2">
                <span className="font-mono text-xs text-[#1D35B3]">03</span>
                <h3 className="text-base font-medium text-[#171717]">Histórico e conclusão</h3>
                <p className="text-sm text-[#525252] leading-relaxed">
                  Mudanças de status e observações técnicas ficam registradas em ordem cronológica sob o mesmo protocolo.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section id="recursos" className="border-t border-black/[0.08] bg-[#F5F7FA]">
          <div className="max-w-[1200px] mx-auto px-6 py-20">
            <div className="max-w-xl space-y-2 mb-12">
              <p className="font-mono text-xs text-[#737373]">Perfis de acesso</p>
              <h2 className="text-[28px] font-medium leading-[1.2] text-[#171717]">
                Cada papel vê exatamente o que precisa operar
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="rounded-xl bg-white border border-black/[0.08] p-6 space-y-3">
                <p className="font-mono text-xs text-[#737373]">Nível 1</p>
                <h3 className="text-base font-medium text-[#171717]">Usuários</h3>
                <p className="text-sm text-[#525252] leading-relaxed">
                  Alunos, professores e colaboradores abrem ocorrências em poucos cliques, acompanham o protocolo e comentam nos próprios chamados.
                </p>
              </div>
              <div className="rounded-xl bg-white border border-black/[0.08] p-6 space-y-3">
                <p className="font-mono text-xs text-[#737373]">Nível 8</p>
                <h3 className="text-base font-medium text-[#171717]">Responsáveis</h3>
                <p className="text-sm text-[#525252] leading-relaxed">
                  Equipes de manutenção e suporte filtram sua fila por prédio ou prioridade, atualizam o status e registram notas técnicas.
                </p>
              </div>
              <div className="rounded-xl bg-white border border-black/[0.08] p-6 space-y-3">
                <p className="font-mono text-xs text-[#737373]">Nível 9</p>
                <h3 className="text-base font-medium text-[#171717]">Administração</h3>
                <p className="text-sm text-[#525252] leading-relaxed">
                  Visão consolidada por prédio, gestão completa de usuários e manutenção dos cadastros de prédios, locais e objetos.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section id="sobre" className="border-t border-black/[0.08] bg-white">
          <div className="max-w-[1200px] mx-auto px-6 py-20 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 space-y-2">
              <p className="font-mono text-xs text-[#737373]">Sobre o projeto</p>
              <h2 className="text-[28px] font-medium leading-[1.2] text-[#171717]">
                Nascido na escola técnica, reconstruído para hoje
              </h2>
            </div>
            <div className="lg:col-span-7 space-y-4 text-sm text-[#525252] leading-relaxed">
              <p>
                O O-Desk surgiu em 2020 como Trabalho de Conclusão de Curso para reduzir o tempo perdido com avisos verbais de manutenção nas unidades da Etec Alberto Feres, Descentralizada Cesário Coimbra e Fatec.
              </p>
              <p>
                Esta versão preserva a modelagem relacional original — prédios, locais, objetos, usuários e ocorrências — e substitui a antiga base em PHP procedural por uma interface React e TypeScript rápida, com painel de indicadores e histórico de atendimento.
              </p>
              <div className="pt-2">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 text-sm font-medium text-[#1D35B3] hover:text-[#16298E] transition-colors duration-150"
                >
                  <span>Explorar com contas de demonstração</span>
                  <ArrowRight size={16} strokeWidth={1.5} />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-black/[0.08] bg-[#F5F7FA]">
        <div className="max-w-[1200px] mx-auto px-6 py-8 flex flex-wrap items-center justify-between gap-4 text-xs text-[#737373]">
          <OdeskLogo size="sm" />
          <span className="font-mono">O-Desk • Gestão de Manutenção Institucional</span>
        </div>
      </footer>
    </div>
  );
}
