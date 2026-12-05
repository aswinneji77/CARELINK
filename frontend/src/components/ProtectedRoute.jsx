// Only lets the listed roles in. Everyone else is sent to login (or their own dashboard).
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ roles, children }) {
  const { role } = useAuth();
  if (!role) return <Navigate to="/login" replace />;
  if (!roles.includes(role)) return <Navigate to={`/${role}`} replace />;
  return children;
}
