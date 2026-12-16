import { NavLink } from 'react-router-dom';
import { Landmark, X } from 'lucide-react';

// Sidebar rendered inside DashboardLayout.
// items = [{ key, to, label, icon, badge? }] — keys are unique per item.
// NavLink `active` highlighting derives from the current route, so exactly
// one item is highlighted at a time.
export default function Sidebar({ items, open, onClose, footer }) {
  return (
    <>
      {open && <button type="button" className="sidebar-scrim" aria-label="Close menu" onClick={onClose} />}
      <aside className={`sidebar${open ? ' sidebar-open' : ''}`} aria-label="Dashboard navigation">
        <div className="sidebar-head">
          <span className="brand">
            <span className="brand-mark"><Landmark size={19} /></span>
            <span>
              CivicPulse
              <span className="brand-sub">Civic issue platform</span>
            </span>
          </span>
          <button type="button" className="sidebar-close" onClick={onClose} aria-label="Close menu">
            <X size={20} />
          </button>
        </div>

        <p className="sidebar-label">Menu</p>
        <nav className="sidebar-nav">
          {items.map(({ key, to, label, icon: Icon, badge }) => (
            <NavLink
              key={key}
              to={to}
              // `end` = exact match only. Without it, "/"-style parents such
              // as Overview (/citizen) stay highlighted on every sub-page.
              end
              className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
              onClick={onClose}
            >
              {Icon ? <Icon size={18} /> : null}
              <span>{label}</span>
              {badge && <span className="link-badge">{badge}</span>}
            </NavLink>
          ))}
        </nav>

        {footer}
      </aside>
    </>
  );
}
