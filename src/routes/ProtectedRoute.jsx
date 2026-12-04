import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

/** allow: array of roles from ['user','organizer','admin']. 'organizer' also satisfies 'user'. */
export default function ProtectedRoute({ allow }) {
  const { role, isAuthenticated } = useAuth();
  const location = useLocation();
  if (!isAuthenticated) return <Navigate to="/login" state={{ from: location }} replace />;
  const ok = allow.includes(role) || (role === 'organizer' && allow.includes('user'));
  return ok ? <Outlet /> : <Navigate to={role === 'admin' ? '/admin' : '/discover'} replace />;
}
