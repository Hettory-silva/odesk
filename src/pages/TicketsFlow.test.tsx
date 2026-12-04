import { Link, MemoryRouter, Route, Routes } from 'react-router-dom';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { OdeskProvider } from '../context/OdeskContext';
import { DB_STORAGE_KEY, SESSION_STORAGE_KEY } from '../store/storage';
import { createSeedDatabase } from '../data/seed';
import { TicketsListPage } from './TicketsListPage';
import { NewTicketPage } from './NewTicketPage';
import { TicketDetailPage } from './TicketDetailPage';

function renderTicketsApp(initialRoute: string, sessionUserId: number) {
  window.localStorage.setItem(SESSION_STORAGE_KEY, String(sessionUserId));
  return render(
    <OdeskProvider>
      <MemoryRouter initialEntries={[initialRoute]}>
        <Routes>
          <Route path="/app/chamados" element={<TicketsListPage />} />
          <Route path="/app/chamados/novo" element={<NewTicketPage />} />
          <Route path="/app/chamados/:id" element={<TicketDetailPage />} />
        </Routes>
      </MemoryRouter>
    </OdeskProvider>
  );
}

describe('Fluxo de Chamados', () => {
  test('TicketsListPage filtra chamados por busca textual e status', async () => {
    const user = userEvent.setup();
    renderTicketsApp('/app/chamados', 1);

    await user.type(screen.getByPlaceholderText(/Buscar/i), 'Projetor');
    expect(screen.getAllByText(/Projetor sem sinal na entrada HDMI/i).length).toBeGreaterThan(0);
    expect(screen.queryByText(/Trinco da janela quebrado/i)).not.toBeInTheDocument();

    await user.clear(screen.getByPlaceholderText(/Buscar/i));
    await user.selectOptions(screen.getByLabelText(/Status/i), '4');
    expect(screen.getAllByText(/Torneira da pia central com vazamento/i).length).toBeGreaterThan(0);
    expect(screen.queryByText(/Trinco da janela quebrado/i)).not.toBeInTheDocument();
  });

  test('TicketsListPage oculta botão excluir para Usuário nível 1 e exibe para Admin', () => {
    const { unmount } = renderTicketsApp('/app/chamados', 51);
    expect(screen.queryByRole('button', { name: /Excluir chamado/i })).not.toBeInTheDocument();
    unmount();

    renderTicketsApp('/app/chamados', 1);
    expect(screen.getAllByRole('button', { name: /Excluir chamado/i }).length).toBeGreaterThan(0);
  });

  test('NewTicketPage filtra locais pelo prédio, mostra responsável automático e reseta objeto ao trocar prédio', async () => {
    const user = userEvent.setup();
    renderTicketsApp('/app/chamados/novo', 51);

    await user.selectOptions(screen.getByLabelText(/Prédio/i), '1');
    await user.selectOptions(screen.getByLabelText(/Local/i), '2');

    expect(screen.getByTestId('auto-responsavel')).toHaveTextContent(/Mateus Santo/i);

    await user.selectOptions(screen.getByLabelText(/Prédio/i), '3');
    expect(screen.getByLabelText(/Local/i)).toHaveValue('');
    expect(screen.getByLabelText(/Objeto/i)).toHaveValue('');
  });

  test('NewTicketPage informa e impede envio quando local selecionado não possui objetos cadastrados', async () => {
    const user = userEvent.setup();
    const seed = createSeedDatabase();
    seed.locais.push({
      id: 99,
      predioId: 3,
      nome: 'Sala Vazia Sem Itens',
      responsavelId: 22,
      createdAt: '2026-12-01T00:00:00.000Z',
    });
    window.localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(seed));

    renderTicketsApp('/app/chamados/novo', 51);
    await user.selectOptions(screen.getByLabelText(/Prédio/i), '3');
    await user.selectOptions(screen.getByLabelText(/Local/i), '99');

    expect(screen.getByText(/não possui objetos cadastrados/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Registrar chamado/i })).toBeDisabled();
  });

  test('TicketDetailPage permite ao Responsável alterar status e adicionar comentário na timeline', async () => {
    const user = userEvent.setup();
    // Ocorrência 101 tem responsavelId = 22 (Carlos Eduardo) e statusId = 1
    renderTicketsApp('/app/chamados/101', 22);

    expect(screen.getByText('1 evento')).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText(/Status do chamado/i), '3');
    await user.click(screen.getByRole('button', { name: /Salvar alterações/i }));
    expect(screen.getByText(/Status alterado para Em andamento/i)).toBeInTheDocument();
    expect(screen.getByText('2 eventos')).toBeInTheDocument();

    await user.type(screen.getByLabelText(/Novo comentário/i), 'Peça de reposição solicitada');
    await user.click(screen.getByRole('button', { name: /Enviar comentário/i }));
    expect(screen.getByText('Peça de reposição solicitada')).toBeInTheDocument();
  });

  test('TicketDetailPage permite editar Prédio, Local e Objeto em cascata', async () => {
    const user = userEvent.setup();
    renderTicketsApp('/app/chamados/101', 1);

    await user.selectOptions(screen.getByLabelText(/^Prédio$/i), '3');
    await user.selectOptions(screen.getByLabelText(/^Local$/i), '9');
    await user.selectOptions(screen.getByLabelText(/^Objeto$/i), '19');
    await user.click(screen.getByRole('button', { name: /Salvar alterações/i }));

    expect(screen.getAllByText('Auditório Principal').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Ar-condicionado').length).toBeGreaterThan(0);
  });

  test('TicketsListPage limpa filtro de status quando searchParams da URL é limpo', async () => {
    const user = userEvent.setup();
    window.localStorage.setItem(SESSION_STORAGE_KEY, '1');
    render(
      <OdeskProvider>
        <MemoryRouter initialEntries={['/app/chamados?status=4']}>
          <Link to="/app/chamados">Limpar rota</Link>
          <Routes>
            <Route path="/app/chamados" element={<TicketsListPage />} />
          </Routes>
        </MemoryRouter>
      </OdeskProvider>
    );

    expect(screen.queryByText(/Trinco da janela quebrado/i)).not.toBeInTheDocument();
    await user.click(screen.getByText('Limpar rota'));
    expect(screen.getAllByText(/Trinco da janela quebrado/i).length).toBeGreaterThan(0);
  });
});
