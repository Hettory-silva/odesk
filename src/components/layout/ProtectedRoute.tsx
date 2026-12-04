import { Navigate, Outlet } from 'react-router-dom';
import { useOdesk } from '../../context/OdeskContext';

export function ProtectedRoute() {
  const { currentUser } = useOdesk();
  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }
  return <Outlet />;
}
