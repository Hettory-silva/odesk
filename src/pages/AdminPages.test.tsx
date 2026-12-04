import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { OdeskProvider } from '../context/OdeskContext';
import { SESSION_STORAGE_KEY } from '../store/storage';
import { UsersPage } from './UsersPage';
import { InfrastructurePage } from './InfrastructurePage';

function renderAdminApp(initialRoute: string, sessionUserId: number) {
  window.localStorage.setItem(SESSION_STORAGE_KEY, String(sessionUserId));
  return render(
    <OdeskProvider>
      <MemoryRouter initialEntries={[initialRoute]}>
        <Routes>
          <Route path="/app/dashboard" element={<div>Painel redirecionado</div>} />
          <Route path="/app/usuarios" element={<UsersPage />} />
          <Route path="/app/infraestrutura" element={<InfrastructurePage />} />
        </Routes>
      </MemoryRouter>
    </OdeskProvider>
  );
}

describe('UsersPage e InfrastructurePage', () => {
  test('UsersPage permite a Usuário nível 1 editar o próprio perfil sem exibir seletor de nível', async () => {
    const user = userEvent.setup();
    renderAdminApp('/app/usuarios', 51);

    expect(screen.queryByRole('button', { name: /Novo usuário/i })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Editar Ana Beatriz/i }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.queryByLabelText(/Nível de acesso/i)).not.toBeInTheDocument();
  });

  test('UsersPage permite ao Admin criar novo usuário e bloqueia exclusão de usuário vinculado', async () => {
    const user = userEvent.setup();
    renderAdminApp('/app/usuarios', 1);

    await user.click(screen.getByRole('button', { name: /Novo usuário/i }));
    await user.type(screen.getByLabelText(/^Nome$/i), 'Rafael');
    await user.type(screen.getByLabelText(/Sobrenome/i), 'Nunes');
    await user.type(screen.getByLabelText(/^RM$/i), '77889');
    await user.type(screen.getByLabelText(/E-mail/i), 'rafael.nunes@etec.sp.gov.br');
    await user.type(screen.getByLabelText(/Senha/i), '123456');
    await user.click(screen.getByRole('button', { name: /Salvar usuário/i }));

    expect(screen.getAllByText(/Rafael Nunes/i).length).toBeGreaterThan(0);

    await user.click(screen.getByRole('button', { name: /Excluir Carlos Eduardo/i }));
    await user.click(screen.getByRole('button', { name: /Confirmar exclusão/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/responsável|vinculad/i);
  });

  test('InfrastructurePage redireciona usuário não-Admin para /app/dashboard', () => {
    renderAdminApp('/app/infraestrutura', 51);
    expect(screen.getByText('Painel redirecionado')).toBeInTheDocument();
  });

  test('InfrastructurePage cria novo prédio e bloqueia exclusão de prédio com locais vinculados', async () => {
    const user = userEvent.setup();
    renderAdminApp('/app/infraestrutura', 1);

    await user.type(screen.getByLabelText(/Nome do prédio/i), 'Bloco Oficina Mecânica');
    await user.click(screen.getByRole('button', { name: /Adicionar prédio/i }));
    expect(screen.getByText('Bloco Oficina Mecânica')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Excluir prédio Etec Alberto Feres/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/locais vinculados/i);
  });

  test('InfrastructurePage sai do modo edição se o prédio em edição for excluído', async () => {
    const user = userEvent.setup();
    renderAdminApp('/app/infraestrutura', 1);

    await user.type(screen.getByLabelText(/Nome do prédio/i), 'Bloco Temporário');
    await user.click(screen.getByRole('button', { name: /Adicionar prédio/i }));

    await user.click(screen.getByRole('button', { name: /Editar prédio Bloco Temporário/i }));
    expect(screen.getByRole('button', { name: /Salvar prédio/i })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Excluir prédio Bloco Temporário/i }));
    expect(screen.getByRole('button', { name: /Adicionar prédio/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/Nome do prédio/i)).toHaveValue('');
  });
});
