import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Building2,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Menu,
  PlusCircle,
  RotateCcw,
  Users,
  X,
} from 'lucide-react';
import { useOdesk } from '../../context/OdeskContext';
import { canManageInfrastructure } from '../../store/domain';
import { ROLE_META } from '../../utils/format';
import { OdeskLogo } from '../ui/OdeskLogo';
import { Avatar } from '../ui/Avatar';
import { Modal } from '../ui/Modal';

const PAGE_TITLES: Array<{ match: (path: string) => boolean; title: string }> = [
  { match: (p) => p.startsWith('/app/dashboard'), title: 'Painel de controle' },
  { match: (p) => p === '/app/chamados/novo', title: 'Novo chamado' },
  { match: (p) => p.startsWith('/app/chamados/'), title: 'Detalhes do chamado' },
  { match: (p) => p.startsWith('/app/chamados'), title: 'Chamados' },
  { match: (p) => p.startsWith('/app/usuarios'), title: 'Usuários' },
  { match: (p) => p.startsWith('/app/infraestrutura'), title: 'Infraestrutura' },
];

export function AppShell() {
  const { currentUser, logout, resetDemoData } = useOdesk();
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [resetModalOpen, setResetModalOpen] = useState(false);

  if (!currentUser) return null;

  const pageTitle =
    PAGE_TITLES.find((entry) => entry.match(location.pathname))?.title ?? 'O-Desk';
  const showInfra = canManageInfrastructure(currentUser);

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const handleConfirmReset = () => {
    resetDemoData();
    setResetModalOpen(false);
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `relative h-9 px-3 rounded-lg flex items-center gap-2.5 text-sm transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#1D35B3] ${
      isActive
        ? 'bg-[#F4F4F5] text-[#171717] font-medium'
        : 'text-[#525252] hover:bg-[#F4F4F5]/70 hover:text-[#171717]'
    }`;

  const renderNavItems = (onNavigate?: () => void) => (
    <div className="px-3 py-4 flex-1 overflow-y-auto">
      <div className="px-3 pb-2 text-xs text-[#737373]">Operação</div>
      <nav className="space-y-1" aria-label="Operação">
        <NavLink to="/app/dashboard" className={navLinkClass} onClick={onNavigate}>
          {({ isActive }) => (
            <>
              {isActive ? (
                <span className="absolute left-0 top-2 bottom-2 w-0.5 rounded-full bg-[#1D35B3]" />
              ) : null}
              <LayoutDashboard size={16} strokeWidth={1.5} className="text-[#737373] shrink-0" />
              <span>Painel de controle</span>
            </>
          )}
        </NavLink>
        <NavLink to="/app/chamados" end className={navLinkClass} onClick={onNavigate}>
          {({ isActive }) => (
            <>
              {isActive ? (
                <span className="absolute left-0 top-2 bottom-2 w-0.5 rounded-full bg-[#1D35B3]" />
              ) : null}
              <ClipboardList size={16} strokeWidth={1.5} className="text-[#737373] shrink-0" />
              <span>Chamados</span>
            </>
          )}
        </NavLink>
        <NavLink to="/app/chamados/novo" className={navLinkClass} onClick={onNavigate}>
          {({ isActive }) => (
            <>
              {isActive ? (
                <span className="absolute left-0 top-2 bottom-2 w-0.5 rounded-full bg-[#1D35B3]" />
              ) : null}
              <PlusCircle size={16} strokeWidth={1.5} className="text-[#737373] shrink-0" />
              <span>Novo chamado</span>
            </>
          )}
        </NavLink>
      </nav>

      <div className="px-3 pt-6 pb-2 text-xs text-[#737373]">Gestão</div>
      <nav className="space-y-1" aria-label="Gestão">
        <NavLink to="/app/usuarios" className={navLinkClass} onClick={onNavigate}>
          {({ isActive }) => (
            <>
              {isActive ? (
                <span className="absolute left-0 top-2 bottom-2 w-0.5 rounded-full bg-[#1D35B3]" />
              ) : null}
              <Users size={16} strokeWidth={1.5} className="text-[#737373] shrink-0" />
              <span>Usuários</span>
            </>
          )}
        </NavLink>
        {showInfra ? (
          <NavLink to="/app/infraestrutura" className={navLinkClass} onClick={onNavigate}>
            {({ isActive }) => (
              <>
                {isActive ? (
                  <span className="absolute left-0 top-2 bottom-2 w-0.5 rounded-full bg-[#1D35B3]" />
                ) : null}
                <Building2 size={16} strokeWidth={1.5} className="text-[#737373] shrink-0" />
                <span>Infraestrutura</span>
              </>
            )}
          </NavLink>
        ) : null}
      </nav>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#171717] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-[248px] shrink-0 bg-white border-r border-black/[0.08]">
        <div className="h-[60px] px-5 flex items-center border-b border-black/[0.08]">
          <Link to="/app/dashboard" className="rounded-md focus-visible:outline-2 focus-visible:outline-[#1D35B3]">
            <OdeskLogo size="sm" />
          </Link>
        </div>
        {renderNavItems()}
        <div className="p-4 border-t border-black/[0.08] flex items-center gap-3">
          <Avatar
            nome={currentUser.nome}
            sobrenome={currentUser.sobrenome}
            avatar={currentUser.avatar}
            size="sm"
          />
          <div className="min-w-0 flex-1">
            <div className="text-[13px] font-medium text-[#171717] truncate">
              {currentUser.nome} {currentUser.sobrenome}
            </div>
            <div className="font-mono text-xs text-[#737373] truncate">
              {ROLE_META[currentUser.nivel].label} • RM {currentUser.rm}
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen ? (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/35 odesk-modal-backdrop"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[264px] max-w-[85vw] bg-white border-r border-black/[0.08] flex flex-col odesk-drawer-panel">
            <div className="h-[60px] px-5 flex items-center justify-between border-b border-black/[0.08]">
              <OdeskLogo size="sm" />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Fechar menu"
                className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-[#737373] hover:bg-[#F4F4F5]"
              >
                <X size={16} strokeWidth={1.5} />
              </button>
            </div>
            {renderNavItems(() => setMobileMenuOpen(false))}
          </aside>
        </div>
      ) : null}

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-20 h-[60px] bg-white border-b border-black/[0.08] px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Abrir menu"
              className="lg:hidden w-9 h-9 rounded-lg inline-flex items-center justify-center text-[#525252] hover:bg-[#F4F4F5] transition-colors duration-150"
            >
              <Menu size={18} strokeWidth={1.5} />
            </button>
            <span className="text-sm font-medium text-[#171717] truncate">{pageTitle}</span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setResetModalOpen(true)}
              className="h-8 px-3 rounded-lg border border-black/[0.1] bg-white hover:bg-[#F4F4F5] text-xs font-medium text-[#525252] hover:text-[#171717] inline-flex items-center gap-1.5 transition-colors duration-150"
            >
              <RotateCcw size={14} strokeWidth={1.5} />
              <span className="hidden sm:inline">Restaurar demo</span>
            </button>

            <div className="hidden md:flex items-center gap-2 pl-2 border-l border-black/[0.08]">
              <Avatar
                nome={currentUser.nome}
                sobrenome={currentUser.sobrenome}
                avatar={currentUser.avatar}
                size="sm"
              />
              <span className="text-xs text-[#525252]">
                {currentUser.nome} ({ROLE_META[currentUser.nivel].label})
              </span>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="h-8 px-3 rounded-lg text-xs font-medium text-[#525252] hover:bg-[#F4F4F5] hover:text-[#171717] inline-flex items-center gap-1.5 transition-colors duration-150"
            >
              <LogOut size={14} strokeWidth={1.5} />
              <span>Sair</span>
            </button>
          </div>
        </header>

        <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div key={location.pathname} className="odesk-page-enter">
            <Outlet />
          </div>
        </main>
      </div>

      <Modal
        open={resetModalOpen}
        title="Restaurar dados de demonstração"
        onClose={() => setResetModalOpen(false)}
        maxWidthClass="max-w-md"
      >
        <div className="space-y-4">
          <p className="text-sm text-[#525252] leading-relaxed">
            Esta ação substitui todas as alterações locais (chamados, usuários e infraestrutura) pelo conjunto inicial de demonstração do O-Desk.
          </p>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setResetModalOpen(false)}
              className="h-9 px-4 rounded-lg border border-black/[0.1] bg-white hover:bg-[#F4F4F5] text-sm text-[#171717] transition-colors duration-150"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleConfirmReset}
              className="h-9 px-4 rounded-lg bg-[#1D35B3] hover:bg-[#16298E] text-white text-sm font-medium transition-colors duration-150"
            >
              Confirmar restauração
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
