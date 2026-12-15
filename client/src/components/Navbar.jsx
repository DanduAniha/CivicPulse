import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Landmark, LogOut, LayoutDashboard, ShieldCheck, Building2, Users } from 'lucide-react';
import { useAuth, roleHome } from '../context/AuthContext';

const ROLE_LABEL = {
  citizen: 'Citizen',
  admin: 'Administrator',
  departmentOfficer: 'Department Officer',
};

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
        <span className="brand-mark"><Landmark size={20} /></span>
        <span>CivicPulse</span>
      </Link>

      <nav className="nav-links" aria-label="Primary">
        {user ? (
          <>
            <NavLink to={roleHome(user.role)} className="nav-link">
              <LayoutDashboard size={16} /> Dashboard
            </NavLink>
            {user.role === 'admin' && (
              <span className="nav-link nav-link-static">
                <ShieldCheck size={16} /> Admin
              </span>
            )}
            {user.role === 'departmentOfficer' && user.department && (
              <span className="nav-link nav-link-static">
                <Building2 size={16} /> {user.department}
              </span>
            )}
            <span className="nav-user">
              <Users size={16} />
              <span className="nav-user-text">
                <strong>{user.name}</strong>
                <small>{ROLE_LABEL[user.role] || user.role}</small>
              </span>
            </span>
            <button type="button" className="btn btn-ghost" onClick={handleLogout}>
              <LogOut size={16} /> Logout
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
