import {
  LayoutDashboard, ClipboardList, Loader2, CheckCircle2, Inbox, Building2,
} from 'lucide-react';
import DashboardLayout from '../components/dashboard/DashboardLayout';
import StatCard from '../components/dashboard/StatCard';
import EmptyState from '../components/dashboard/EmptyState';
import PendingNotice from '../components/dashboard/PendingNotice';
import { useAuth } from '../context/AuthContext';

// Queue sections scaffolded for Phase C/D. Counts stay pending (—) until the
// department-scoped complaint API exists; no fabricated numbers.
const NAV_ITEMS = [
  { to: '/officer', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/officer', label: 'Assigned Complaints', icon: ClipboardList, end: true },
  { to: '/officer', label: 'Pending Issues', icon: Loader2, end: true },
  { to: '/officer', label: 'Resolved Issues', icon: CheckCircle2, end: true },
];

const QUEUES = [
  {
    icon: ClipboardList,
    title: 'Assigned Complaints',
    text: 'Every complaint assigned to your department, highest priority first.',
  },
  {
    icon: Loader2,
    title: 'Pending Issues',
    text: 'Open and in-review complaints awaiting action from your department.',
  },
  {
    icon: CheckCircle2,
    title: 'Resolved Issues',
    text: 'Complaints your department has resolved, with full status history.',
  },
];

export default function OfficerDashboard() {
  const { user } = useAuth();
  const department = user?.department || 'your department';

  return (
    <DashboardLayout
      items={NAV_ITEMS}
      title={`${department.charAt(0).toUpperCase()}${department.slice(1)} department`}
      subtitle={`Welcome, ${user?.name}. You only access and update complaints assigned to ${department}.`}
    >
      <div className="stat-grid">
        <StatCard icon={Building2} label="Department" value={department} hint="From your officer account" />
        <StatCard icon={ClipboardList} label="Assigned complaints" pending hint="Complaint API — Phase C" />
        <StatCard icon={Loader2} label="Pending issues" pending hint="Complaint API — Phase C" />
        <StatCard icon={CheckCircle2} label="Resolved issues" pending hint="Complaint API — Phase C" />
      </div>

      <PendingNotice>
        The complaint queue and status-management interface are prepared for Phase C/D
        integration. Counts above are intentionally blank until the department-scoped
        complaint API is live — no placeholder records are shown.
      </PendingNotice>

      <div className="grid-cards">
        {QUEUES.map(({ icon: Icon, title, text }) => (
          <article className="card feature-card" key={title}>
            <div className="feature-icon"><Icon size={22} /></div>
            <h3>{title}</h3>
            <p className="muted">{text}</p>
            <span className="badge badge-pending">Pending Phase C/D integration</span>
          </article>
        ))}
      </div>

      <EmptyState
        icon={Inbox}
        title="Queue is empty — for now"
        message={`No complaints are assigned to ${department} yet. Once citizens can report issues (Phase C), assigned complaints will appear here, scoped to your department only.`}
        pending
      />
    </DashboardLayout>
  );
}
