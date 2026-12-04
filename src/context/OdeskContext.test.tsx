import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { OdeskProvider, useOdesk } from './OdeskContext';

function ContextProbe() {
  const { db, currentUser, login, logout, deleteTicket, resetDemoData } = useOdesk();
  return (
    <div>
      <div data-testid="user">{currentUser ? currentUser.email : 'anon'}</div>
      <div data-testid="count">{db.ocorrencias.length}</div>
      <button onClick={() => login('hettory.silva@etec.sp.gov.br', '123456')}>Entrar</button>
      <button onClick={() => logout()}>Sair</button>
      <button onClick={() => deleteTicket(db.ocorrencias[0].id)}>Excluir primeiro</button>
      <button onClick={() => resetDemoData()}>Restaurar</button>
    </div>
  );
}

describe('OdeskContext', () => {
  test('login autentica usuário, persiste sessão e logout limpa currentUser', async () => {
    const user = userEvent.setup();
    render(
      <OdeskProvider>
        <ContextProbe />
      </OdeskProvider>
    );

    expect(screen.getByTestId('user')).toHaveTextContent('anon');
    await user.click(screen.getByText('Entrar'));
    expect(screen.getByTestId('user')).toHaveTextContent('hettory.silva@etec.sp.gov.br');

    await user.click(screen.getByText('Sair'));
    expect(screen.getByTestId('user')).toHaveTextContent('anon');
  });

  test('resetDemoData restaura chamados iniciais após exclusão', async () => {
    const user = userEvent.setup();
    render(
      <OdeskProvider>
        <ContextProbe />
      </OdeskProvider>
    );

    await user.click(screen.getByText('Entrar'));
    expect(screen.getByTestId('count')).toHaveTextContent('10');

    await user.click(screen.getByText('Excluir primeiro'));
    expect(screen.getByTestId('count')).toHaveTextContent('9');

    await user.click(screen.getByText('Restaurar'));
    expect(screen.getByTestId('count')).toHaveTextContent('10');
    expect(screen.getByTestId('user')).toHaveTextContent('hettory.silva@etec.sp.gov.br');
  });
});
