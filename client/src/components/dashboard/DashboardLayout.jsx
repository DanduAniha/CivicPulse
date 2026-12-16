import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, LogOut, Landmark } from 'lucide-react';
import { useAuth, roleHome } from '../../context/AuthContext';
import Sidebar from './Sidebar';

const ROLE_LABEL = {
  citizen: 'Citizen',
  admin: 'Administrator',
  departmentOfficer: 'Department Officer',
};

function initials(name = '') {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('') || '?';
}

function capitalize(value = '') {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

// The single authenticated shell: one sidebar + one topbar.
// `actions` renders page-level buttons (e.g. "Add Officer") in the heading row.
export default function DashboardLayout({ items, title, subtitle, actions, children, section }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Sections (e.g. admin Officers/Complaints) are distinct routes rendered
  // by the same dashboard page component. Children may be a function that
  // receives the active section so only that section's content is shown.
  const activePath = (section ? `${pathname.replace(/\/$/, '')}/${section}` : pathname);
  const currentSection = section || pathname.split('/').filter(Boolean).pop() || 'overview';
  const renderChildren = typeof children === 'function' ? children(currentSection) : children;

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
              <span className="avatar" aria-hidden="true">{initials(user?.name)}</span>
              <span className="sidebar-user-text">
                <strong>{user?.name}</strong>
                <small>{ROLE_LABEL[user?.role] || user?.role}</small>
                {user?.department && <small>{capitalize(user.department)} department</small>}
              </span>
            </div>
            <button type="button" className="sidebar-logout" onClick={handleLogout}>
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
            <Menu size={20} />
          </button>
          <Link to={roleHome(user?.role)} className="brand topbar-brand">
            <span className="brand-mark"><Landmark size={18} /></span>
            <span>CivicPulse</span>
          </Link>
          <span className="topbar-spacer" />
          <span className="nav-user topbar-user">
            <span className="avatar" aria-hidden="true">{initials(user?.name)}</span>
            <span className="nav-user-text">
              <strong>{user?.name}</strong>
              <small>{ROLE_LABEL[user?.role] || user?.role}{user?.department ? ` · ${capitalize(user.department)}` : ''}</small>
            </span>
          </span>
          {/* Single logout lives in the sidebar footer — topbar stays clean. */}
        </header>

        <main className="dash-content">
          {(title || subtitle || actions) && (
            <div className="panel-head dash-heading" style={{ marginBottom: '1.4rem' }}>
              <div>
                {title && <h1>{title}</h1>}
                {subtitle && <p className="muted" style={{ margin: '0.3rem 0 0' }}>{subtitle}</p>}
              </div>
              {actions && <div className="page-actions">{actions}</div>}
            </div>
          )}
          {renderChildren}
        </main>
      </div>
    </div>
  );
}
