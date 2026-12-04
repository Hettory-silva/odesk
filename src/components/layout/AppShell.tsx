import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Building2,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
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

const SIDEBAR_STORAGE_KEY = 'odesk_sidebar_collapsed_v1';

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
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const desktopNavRef = useRef<HTMLDivElement | null>(null);
  const [indicator, setIndicator] = useState<{ top: number; height: number; visible: boolean }>({
    top: 0,
    height: 36,
    visible: false,
  });

  const showInfra = canManageInfrastructure(currentUser);

  const toggleSidebar = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
      } catch {
        // noop
      }
      return next;
    });
  };

  useLayoutEffect(() => {
    const container = desktopNavRef.current;
    if (!container) return;
    const activeEl = container.querySelector<HTMLElement>('[aria-current="page"]');
    if (!activeEl) {
      setIndicator((prev) => ({ ...prev, visible: false }));
      return;
    }
    const containerRect = container.getBoundingClientRect();
    const activeRect = activeEl.getBoundingClientRect();
    const top = activeRect.top - containerRect.top + container.scrollTop;
    const height = activeRect.height || 36;
    setIndicator({ top, height, visible: true });
  }, [location.pathname, sidebarCollapsed, showInfra]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  if (!currentUser) return null;

  const pageTitle =
    PAGE_TITLES.find((entry) => entry.match(location.pathname))?.title ?? 'O-Desk';

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const handleConfirmReset = () => {
    resetDemoData();
    setResetModalOpen(false);
  };

  const desktopNavLinkClass = ({ isActive }: { isActive: boolean }) =>
    `relative z-10 h-9 rounded-lg flex items-center text-sm focus-visible:outline-2 focus-visible:outline-[#1D35B3] ${
      sidebarCollapsed ? 'justify-center px-0' : 'px-3 gap-2.5'
    } ${
      isActive
        ? 'text-[#171717] font-medium'
        : 'text-[#525252] hover:bg-[#F4F4F5]/65 hover:text-[#171717]'
    }`;

  const mobileNavLinkClass = ({ isActive }: { isActive: boolean }) =>
    `relative h-10 px-3 rounded-lg flex items-center gap-2.5 text-sm focus-visible:outline-2 focus-visible:outline-[#1D35B3] ${
      isActive
        ? 'bg-[#F4F4F5] text-[#171717] font-medium'
        : 'text-[#525252] hover:bg-[#F4F4F5]/70 hover:text-[#171717]'
    }`;

  const navItems = [
    { group: 'operacao', to: '/app/dashboard', end: false, label: 'Painel de controle', icon: LayoutDashboard },
    { group: 'operacao', to: '/app/chamados', end: true, label: 'Chamados', icon: ClipboardList },
    { group: 'operacao', to: '/app/chamados/novo', end: false, label: 'Novo chamado', icon: PlusCircle },
    { group: 'gestao', to: '/app/usuarios', end: false, label: 'Usuários', icon: Users },
    ...(showInfra
      ? [{ group: 'gestao', to: '/app/infraestrutura', end: false, label: 'Infraestrutura', icon: Building2 }]
      : []),
  ];

  const operacaoItems = navItems.filter((item) => item.group === 'operacao');
  const gestaoItems = navItems.filter((item) => item.group === 'gestao');

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#171717] flex overflow-x-clip">
      {/* Desktop Collapsible Sidebar with Gliding Active Indicator */}
      <aside
        className={`hidden lg:flex lg:flex-col shrink-0 bg-white border-r border-black/[0.08] odesk-sidebar-shell overflow-hidden ${
          sidebarCollapsed ? 'w-[72px]' : 'w-[252px]'
        }`}
      >
        <div
          className={`h-[60px] flex items-center border-b border-black/[0.08] ${
            sidebarCollapsed ? 'justify-center px-2' : 'justify-between px-4'
          }`}
        >
          <Link
            to="/app/dashboard"
            className="rounded-md focus-visible:outline-2 focus-visible:outline-[#1D35B3] overflow-hidden"
            title="O-Desk"
          >
            {sidebarCollapsed ? (
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#1D35B3] text-white font-semibold text-xs">
                O
              </span>
            ) : (
              <OdeskLogo size="sm" />
            )}
          </Link>

          {!sidebarCollapsed ? (
            <button
              type="button"
              onClick={toggleSidebar}
              aria-label="Recolher barra lateral"
              aria-expanded={true}
              title="Recolher barra lateral"
              className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-[#737373] hover:bg-[#F4F4F5] hover:text-[#171717]"
            >
              <PanelLeftClose size={16} strokeWidth={1.5} />
            </button>
          ) : null}
        </div>

        <div ref={desktopNavRef} className="relative px-3 py-4 flex-1 overflow-y-auto overflow-x-hidden">
          {/* Gliding active background & cobalt rail */}
          <div
            aria-hidden="true"
            className="odesk-sidebar-pill pointer-events-none absolute left-3 right-3 rounded-lg bg-[#F4F4F5]"
            style={{
              top: 0,
              height: `${indicator.height}px`,
              transform: `translateY(${indicator.top}px)`,
              opacity: indicator.visible ? 1 : 0,
            }}
          >
            <span className="absolute left-0 top-2 bottom-2 w-[3px] rounded-full bg-[#1D35B3]" />
          </div>

          <div
            className={`px-3 pb-2 text-xs text-[#737373] whitespace-nowrap odesk-sidebar-label ${
              sidebarCollapsed ? 'opacity-0 -translate-x-2 h-0 pb-0 overflow-hidden' : 'opacity-100 translate-x-0'
            }`}
          >
            Operação
          </div>
          <nav className="space-y-1" aria-label="Operação">
            {operacaoItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  title={sidebarCollapsed ? item.label : undefined}
                  className={desktopNavLinkClass}
                >
                  {({ isActive }) => (
                    <>
                      <Icon
                        size={16}
                        strokeWidth={1.5}
                        className={`shrink-0 ${isActive ? 'text-[#1D35B3]' : 'text-[#737373]'}`}
                      />
                      <span
                        className={`whitespace-nowrap overflow-hidden odesk-sidebar-label ${
                          sidebarCollapsed
                            ? 'opacity-0 max-w-0 -translate-x-2'
                            : 'opacity-100 max-w-[180px] translate-x-0'
                        }`}
                      >
                        {item.label}
                      </span>
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>

          <div
            className={`px-3 pt-6 pb-2 text-xs text-[#737373] whitespace-nowrap odesk-sidebar-label ${
              sidebarCollapsed
                ? 'opacity-0 -translate-x-2 pt-4 pb-1 border-t border-black/[0.06] mt-4 h-0 overflow-hidden'
                : 'opacity-100 translate-x-0'
            }`}
          >
            Gestão
          </div>
          <nav className={`space-y-1 ${sidebarCollapsed ? 'mt-4 pt-4 border-t border-black/[0.06]' : ''}`} aria-label="Gestão">
            {gestaoItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  title={sidebarCollapsed ? item.label : undefined}
                  className={desktopNavLinkClass}
                >
                  {({ isActive }) => (
                    <>
                      <Icon
                        size={16}
                        strokeWidth={1.5}
                        className={`shrink-0 ${isActive ? 'text-[#1D35B3]' : 'text-[#737373]'}`}
                      />
                      <span
                        className={`whitespace-nowrap overflow-hidden odesk-sidebar-label ${
                          sidebarCollapsed
                            ? 'opacity-0 max-w-0 -translate-x-2'
                            : 'opacity-100 max-w-[180px] translate-x-0'
                        }`}
                      >
                        {item.label}
                      </span>
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div
          className={`p-3 border-t border-black/[0.08] flex items-center ${
            sidebarCollapsed ? 'justify-center' : 'gap-3 px-4'
          }`}
        >
          {sidebarCollapsed ? (
            <button
              type="button"
              onClick={toggleSidebar}
              aria-label="Expandir barra lateral"
              aria-expanded={false}
              title="Expandir barra lateral"
              className="w-9 h-9 rounded-lg inline-flex items-center justify-center text-[#525252] hover:bg-[#F4F4F5] hover:text-[#171717]"
            >
              <PanelLeftOpen size={16} strokeWidth={1.5} />
            </button>
          ) : (
            <>
              <Avatar
                nome={currentUser.nome}
                sobrenome={currentUser.sobrenome}
                avatar={currentUser.avatar}
                size="sm"
              />
              <div className="min-w-0 flex-1 overflow-hidden">
                <div className="text-[13px] font-medium text-[#171717] truncate">
                  {currentUser.nome} {currentUser.sobrenome}
                </div>
                <div className="font-mono text-xs text-[#737373] truncate">
                  {ROLE_META[currentUser.nivel].label} • RM {currentUser.rm}
                </div>
              </div>
            </>
          )}
        </div>
      </aside>

      {/* Smooth Two-Way Mobile Drawer Sidebar */}
      <div
        aria-hidden={!mobileMenuOpen}
        className={`fixed inset-0 z-40 lg:hidden flex ${
          mobileMenuOpen ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
      >
        <div
          onClick={() => setMobileMenuOpen(false)}
          className={`fixed inset-0 bg-black/35 odesk-drawer-backdrop ${
            mobileMenuOpen ? 'opacity-100' : 'opacity-0'
          }`}
          aria-hidden="true"
        />
        <aside
          data-open={mobileMenuOpen ? 'true' : 'false'}
          className="relative z-10 w-[272px] max-w-[85vw] bg-white border-r border-black/[0.08] shadow-[0_8px_24px_rgba(0,0,0,0.12)] flex flex-col odesk-drawer-panel"
        >
          <div className="h-[60px] px-5 flex items-center justify-between border-b border-black/[0.08]">
            <OdeskLogo size="sm" />
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Fechar menu"
              tabIndex={mobileMenuOpen ? 0 : -1}
              className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-[#737373] hover:bg-[#F4F4F5]"
            >
              <X size={16} strokeWidth={1.5} />
            </button>
          </div>
          <div className="px-3 py-4 flex-1 overflow-y-auto">
            <div className="px-3 pb-2 text-xs text-[#737373]">Operação</div>
            <nav className="space-y-1" aria-label="Menu mobile operação">
              {operacaoItems.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    tabIndex={mobileMenuOpen ? 0 : -1}
                    style={{ ['--stagger-i' as string]: idx }}
                    className={({ isActive }) => `odesk-drawer-item ${mobileNavLinkClass({ isActive })}`}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {({ isActive }) => (
                      <>
                        {isActive ? (
                          <span className="absolute left-0 top-2 bottom-2 w-[3px] rounded-full bg-[#1D35B3]" />
                        ) : null}
                        <Icon
                          size={16}
                          strokeWidth={1.5}
                          className={`shrink-0 ${isActive ? 'text-[#1D35B3]' : 'text-[#737373]'}`}
                        />
                        <span>{item.label}</span>
                      </>
                    )}
                  </NavLink>
                );
              })}
            </nav>

            <div className="px-3 pt-6 pb-2 text-xs text-[#737373]">Gestão</div>
            <nav className="space-y-1" aria-label="Menu mobile gestão">
              {gestaoItems.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    tabIndex={mobileMenuOpen ? 0 : -1}
                    style={{ ['--stagger-i' as string]: operacaoItems.length + idx }}
                    className={({ isActive }) => `odesk-drawer-item ${mobileNavLinkClass({ isActive })}`}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {({ isActive }) => (
                      <>
                        {isActive ? (
                          <span className="absolute left-0 top-2 bottom-2 w-[3px] rounded-full bg-[#1D35B3]" />
                        ) : null}
                        <Icon
                          size={16}
                          strokeWidth={1.5}
                          className={`shrink-0 ${isActive ? 'text-[#1D35B3]' : 'text-[#737373]'}`}
                        />
                        <span>{item.label}</span>
                      </>
                    )}
                  </NavLink>
                );
              })}
            </nav>
          </div>
          <div className="p-4 border-t border-black/[0.08] flex items-center gap-3">
            <Avatar
              nome={currentUser.nome}
              sobrenome={currentUser.sobrenome}
              avatar={currentUser.avatar}
              size="sm"
            />
            <div className="min-w-0">
              <div className="text-[13px] font-medium text-[#171717] truncate">
                {currentUser.nome} {currentUser.sobrenome}
              </div>
              <div className="font-mono text-xs text-[#737373] truncate">
                {ROLE_META[currentUser.nivel].label} • RM {currentUser.rm}
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-20 h-[60px] bg-white border-b border-black/[0.08] px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Abrir menu"
              className="lg:hidden w-9 h-9 rounded-lg inline-flex items-center justify-center text-[#525252] hover:bg-[#F4F4F5]"
            >
              <Menu size={18} strokeWidth={1.5} />
            </button>
            <span key={pageTitle} className="odesk-row-enter text-sm font-medium text-[#171717] truncate">
              {pageTitle}
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setResetModalOpen(true)}
              className="h-8 px-3 rounded-lg border border-black/[0.1] bg-white hover:bg-[#F4F4F5] text-xs font-medium text-[#525252] hover:text-[#171717] inline-flex items-center gap-1.5"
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
              className="h-8 px-3 rounded-lg text-xs font-medium text-[#525252] hover:bg-[#F4F4F5] hover:text-[#171717] inline-flex items-center gap-1.5"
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
              className="h-9 px-4 rounded-lg border border-black/[0.1] bg-white hover:bg-[#F4F4F5] text-sm text-[#171717]"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleConfirmReset}
              className="h-9 px-4 rounded-lg bg-[#1D35B3] hover:bg-[#16298E] text-white text-sm font-medium"
            >
              Confirmar restauração
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
