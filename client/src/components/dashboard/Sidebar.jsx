import { NavLink } from 'react-router-dom';
import { Landmark, X } from 'lucide-react';

// Sidebar rendered inside DashboardLayout. `items` = [{ to, label, icon, end? }]
// Active route highlighting comes from NavLink's automatic `active` class.
export default function Sidebar({ items, open, onClose, footer }) {
  return (
    <>
      {open && <button type="button" className="sidebar-scrim" aria-label="Close menu" onClick={onClose} />}
      <aside className={`sidebar${open ? ' sidebar-open' : ''}`} aria-label="Dashboard">
        <div className="sidebar-head">
          <span className="brand">
            <span className="brand-mark"><Landmark size={18} /></span>
            <span>CivicPulse</span>
          </span>
          <button type="button" className="sidebar-close" onClick={onClose} aria-label="Close menu">
            <X size={20} />
          </button>
        </div>

        <nav className="sidebar-nav">
          {items.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
              onClick={onClose}
            >
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        {footer}
      </aside>
    </>
  );
}
