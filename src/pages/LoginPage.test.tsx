import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { OdeskProvider } from '../context/OdeskContext';
import { LoginPage } from './LoginPage';

function renderLogin() {
  return render(
    <OdeskProvider>
      <MemoryRouter initialEntries={['/login']}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/app/dashboard" element={<div>Painel destino</div>} />
        </Routes>
      </MemoryRouter>
    </OdeskProvider>
  );
}

describe('LoginPage', () => {
  test('exibe erro ao submeter credenciais inválidas', async () => {
    const user = userEvent.setup();
    renderLogin();

    await user.type(screen.getByLabelText(/E-mail/i), 'errado@etec.sp.gov.br');
    await user.type(screen.getByLabelText(/Senha/i), 'senhaerrada');
    await user.click(screen.getByRole('button', { name: /^Entrar$/i }));

    expect(screen.getByRole('alert')).toHaveTextContent(/inválid/i);
  });

  test('exibe os três perfis demo: Admin, Responsável e Usuário', () => {
    renderLogin();
    expect(screen.getByRole('button', { name: /Hettory Silva/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Carlos Eduardo/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Ana Beatriz/i })).toBeInTheDocument();
  });

  test('autentica com 1 clique no atalho Admin e navega para /app/dashboard', async () => {
    const user = userEvent.setup();
    renderLogin();

    await user.click(screen.getByRole('button', { name: /Hettory Silva/i }));
    expect(screen.getByText('Painel destino')).toBeInTheDocument();
  });
});
