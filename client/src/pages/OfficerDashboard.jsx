import {
  LayoutDashboard, ClipboardList, Loader2, CheckCircle2, Inbox, Building2,
} from 'lucide-react';
import DashboardLayout from '../components/dashboard/DashboardLayout';
import StatCard from '../components/dashboard/StatCard';
import EmptyState from '../components/dashboard/EmptyState';
import PendingNotice from '../components/dashboard/PendingNotice';
import { useAuth } from '../context/AuthContext';

// Unique sidebar destinations. Phase C/D mounts the real queue screens at
// these routes; until then :section renders this overview.
const NAV_ITEMS = [
  { key: 'officer-overview', to: '/officer', label: 'Overview', icon: LayoutDashboard },
  { key: 'officer-assigned', to: '/officer/assigned', label: 'Assigned Complaints', icon: ClipboardList, badge: 'Phase C' },
  { key: 'officer-pending', to: '/officer/pending', label: 'Pending Issues', icon: Loader2, badge: 'Phase C' },
  { key: 'officer-resolved', to: '/officer/resolved', label: 'Resolved Issues', icon: CheckCircle2, badge: 'Phase D' },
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

function capitalize(value = '') {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export default function OfficerDashboard() {
  const { user } = useAuth();
  const department = user?.department || '';
  const departmentLabel = department ? `${capitalize(department)} department` : 'Your department';

  return (
    <DashboardLayout
      items={NAV_ITEMS}
      title="Department dashboard"
      subtitle={`Welcome, ${user?.name}. Your queue is scoped to ${departmentLabel.toLowerCase()}.`}
    >
      <section className="card dept-banner">
        <div className="dept-banner-icon"><Building2 size={26} /></div>
        <div>
          <h2>{departmentLabel}</h2>
          <p className="muted">
            You only access and update complaints assigned to this department.
            {department ? '' : ' No department is assigned to your account yet — ask an administrator.'}
          </p>
        </div>
      </section>

      <div className="stat-grid">
        <StatCard icon={ClipboardList} label="Assigned complaints" pending hint="Complaint API — Phase C" />
        <StatCard icon={Loader2} label="Pending issues" pending hint="Complaint API — Phase C" tone="amber" />
        <StatCard icon={CheckCircle2} label="Resolved issues" pending hint="Complaint API — Phase C" tone="green" />
      </div>

      <PendingNotice>
        The complaint queue and status-management interface are prepared for Phase C/D
        integration. Counts above are intentionally blank until the department-scoped
        complaint API is live — no placeholder records are shown.
      </PendingNotice>

      <div className="grid-cards">
        {QUEUES.map(({ icon: Icon, title, text }) => (
          <article className="card feature-card" key={title}>
            <div className="feature-icon"><Icon size={21} /></div>
            <h3>{title}</h3>
            <p className="muted">{text}</p>
            <span className="badge badge-pending">Pending Phase C/D integration</span>
          </article>
        ))}
      </div>

      <EmptyState
        icon={Inbox}
        title="Queue is empty — for now"
        message={`No complaints are assigned to ${departmentLabel.toLowerCase()} yet. Once citizens can report issues (Phase C), assigned complaints will appear here, scoped to your department only.`}
        pending
      />
    </DashboardLayout>
  );
}
