import { Navigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth, roleHome } from '../context/AuthContext';

// Guards a route behind authentication (and optionally a specific role).
// - Auth still hydrating (validating stored token) → spinner, no flash/redirect.
// - Not signed in → /login.
// - Signed in but wrong role → that role's own home.
export default function ProtectedRoute({ children, role }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="page-loading" aria-label="Loading">
        <Loader2 size={28} className="spin" />
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Navigate to={roleHome(user.role)} replace />;

  return children;
}
