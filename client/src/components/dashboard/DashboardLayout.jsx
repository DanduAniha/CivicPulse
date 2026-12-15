import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, LogOut, Landmark } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Sidebar from './Sidebar';

const ROLE_LABEL = {
  citizen: 'Citizen',
  admin: 'Administrator',
  departmentOfficer: 'Department Officer',
};

// Consistent shell for all three dashboards: sidebar (role menu) + topbar
// (mobile toggle, brand, user chip, logout). Page content renders in <main>.
export default function DashboardLayout({ items, title, subtitle, children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="dash-shell">
      <Sidebar
        items={items}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        footer={
          <div className="sidebar-foot">
            <div className="sidebar-user">
              <strong>{user?.name}</strong>
              <small>{ROLE_LABEL[user?.role] || user?.role}</small>
              {user?.department && <small className="capitalize">{user.department} department</small>}
            </div>
            <button type="button" className="btn btn-ghost btn-block" onClick={handleLogout}>
              <LogOut size={16} /> Logout
            </button>
          </div>
        }
      />

      <div className="dash-main">
        <header className="dash-topbar">
          <button
            type="button"
            className="topbar-toggle"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open menu"
          >
            <Menu size={22} />
          </button>
          <Link to="/" className="brand topbar-brand">
            <span className="brand-mark"><Landmark size={18} /></span>
            <span>CivicPulse</span>
          </Link>
          <span className="topbar-spacer" />
          <span className="nav-user topbar-user">
            <span className="nav-user-text">
              <strong>{user?.name}</strong>
              <small>{ROLE_LABEL[user?.role] || user?.role}</small>
            </span>
          </span>
          <button type="button" className="btn btn-ghost" onClick={handleLogout}>
            <LogOut size={16} /> <span className="hide-sm">Logout</span>
          </button>
        </header>

        <main className="dash-content">
          {(title || subtitle) && (
            <div className="dash-heading">
              {title && <h1>{title}</h1>}
              {subtitle && <p className="muted">{subtitle}</p>}
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
