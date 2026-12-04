import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { OdeskProvider } from '../context/OdeskContext';
import { ProtectedRoute } from '../components/layout/ProtectedRoute';
import { AppShell } from '../components/layout/AppShell';
import { DashboardPage } from './DashboardPage';
import { SESSION_STORAGE_KEY } from '../store/storage';

function renderDashboardApp(sessionUserId: number | null) {
  if (sessionUserId !== null) {
    window.localStorage.setItem(SESSION_STORAGE_KEY, String(sessionUserId));
  }
  return render(
    <OdeskProvider>
      <MemoryRouter initialEntries={['/app/dashboard']}>
        <Routes>
          <Route path="/login" element={<div>Tela de login</div>} />
          <Route element={<ProtectedRoute />}>
            <Route element={<AppShell />}>
              <Route path="/app/dashboard" element={<DashboardPage />} />
            </Route>
          </Route>
        </Routes>
      </MemoryRouter>
    </OdeskProvider>
  );
}

describe('AppShell e DashboardPage', () => {
  test('redireciona visitante não autenticado de /app/dashboard para /login', () => {
    renderDashboardApp(null);
    expect(screen.getByText('Tela de login')).toBeInTheDocument();
  });

  test('exibe item Infraestrutura na sidebar para Admin e oculta para Usuário nível 1', () => {
    const { unmount } = renderDashboardApp(1);
    expect(screen.getAllByRole('link', { name: /Infraestrutura/i }).length).toBeGreaterThan(0);
    unmount();

    renderDashboardApp(51);
    expect(screen.queryByRole('link', { name: /Infraestrutura/i })).not.toBeInTheDocument();
  });

  test('renderiza os 4 KPIs corretos calculados a partir dos chamados do seed', () => {
    renderDashboardApp(1);
    expect(screen.getByTestId('kpi-total')).toHaveTextContent('10');
    expect(screen.getByTestId('kpi-pendentes')).toHaveTextContent('3');
    expect(screen.getByTestId('kpi-andamento')).toHaveTextContent('4');
    expect(screen.getByTestId('kpi-concluidas')).toHaveTextContent('3');
  });

  test('restaura dados demo após confirmação no modal da topbar', async () => {
    const user = userEvent.setup();
    renderDashboardApp(1);

    await user.click(screen.getByRole('button', { name: /Restaurar demo/i }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Confirmar restauração/i }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  test('permite recolher e expandir a barra lateral desktop com animação', async () => {
    const user = userEvent.setup();
    renderDashboardApp(1);

    const toggle = screen.getByRole('button', { name: /Recolher barra lateral/i });
    expect(toggle).toHaveAttribute('aria-expanded', 'true');

    await user.click(toggle);
    const expandBtn = screen.getByRole('button', { name: /Expandir barra lateral/i });
    expect(expandBtn).toHaveAttribute('aria-expanded', 'false');

    await user.click(expandBtn);
    expect(screen.getByRole('button', { name: /Recolher barra lateral/i })).toHaveAttribute(
      'aria-expanded',
      'true'
    );
  });

  test('alterna o gráfico principal entre barras por prédio e evolução em linha', async () => {
    const user = userEvent.setup();
    renderDashboardApp(1);

    expect(screen.getByText(/Volume de chamados por prédio/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /^Evolução$/i }));
    expect(screen.getByRole('img', { name: /Gráfico de evolução de chamados/i })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^Por prédio$/i }));
    expect(screen.getByText(/Volume de chamados por prédio/i)).toBeInTheDocument();
  });
});
