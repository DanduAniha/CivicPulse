import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Landmark, LogOut, LayoutDashboard } from 'lucide-react';
import { useAuth, roleHome } from '../context/AuthContext';

const ROLE_LABEL = {
  citizen: 'Citizen',
  admin: 'Administrator',
  departmentOfficer: 'Department Officer',
};

function initials(name = '') {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('') || '?';
}

// Public header — rendered only by PublicLayout (/, /login, /register).
export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <header className="navbar">
      <Link to="/" className="brand">
        <span className="brand-mark"><Landmark size={19} /></span>
        <span>
          CivicPulse
          <span className="brand-sub">Civic issue platform</span>
        </span>
      </Link>

      <nav className="nav-links" aria-label="Primary">
        {user ? (
          <>
            <NavLink to={roleHome(user.role)} className="nav-link">
              <LayoutDashboard size={16} /> Dashboard
            </NavLink>
            <span className="nav-user">
              <span className="avatar" aria-hidden="true">{initials(user.name)}</span>
              <span className="nav-user-text">
                <strong>{user.name}</strong>
                <small>{ROLE_LABEL[user.role] || user.role}</small>
              </span>
            </span>
            <button type="button" className="btn btn-outline btn-sm" onClick={handleLogout}>
              <LogOut size={15} /> Logout
            </button>
          </>
        ) : (
          <>
            <NavLink to="/login" className="nav-link">Sign in</NavLink>
            <Link to="/register" className="btn btn-primary btn-sm">Get started</Link>
          </>
        )}
      </nav>
    </header>
  );
}
