import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { OdeskProvider } from './context/OdeskContext';
import { ToastContainer } from './components/ui/ToastContainer';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import { AppShell } from './components/layout/AppShell';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { TicketsListPage } from './pages/TicketsListPage';
import { NewTicketPage } from './pages/NewTicketPage';
import { TicketDetailPage } from './pages/TicketDetailPage';
import { UsersPage } from './pages/UsersPage';
import { InfrastructurePage } from './pages/InfrastructurePage';

export function App() {
  return (
    <OdeskProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route element={<ProtectedRoute />}>
            <Route element={<AppShell />}>
              <Route path="/app/dashboard" element={<DashboardPage />} />
              <Route path="/app/chamados" element={<TicketsListPage />} />
              <Route path="/app/chamados/novo" element={<NewTicketPage />} />
              <Route path="/app/chamados/:id" element={<TicketDetailPage />} />
              <Route path="/app/usuarios" element={<UsersPage />} />
              <Route path="/app/infraestrutura" element={<InfrastructurePage />} />
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <ToastContainer />
      </BrowserRouter>
    </OdeskProvider>
  );
}
