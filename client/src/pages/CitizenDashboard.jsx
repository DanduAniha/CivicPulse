import {
  LayoutDashboard, Camera, ClipboardList, Users, SearchCheck,
  Inbox, Loader2,
} from 'lucide-react';
import DashboardLayout from '../components/dashboard/DashboardLayout';
import StatCard from '../components/dashboard/StatCard';
import EmptyState from '../components/dashboard/EmptyState';
import PendingNotice from '../components/dashboard/PendingNotice';
import { useAuth } from '../context/AuthContext';

// Navigation targets for Phase C. All point at this dashboard for now;
// Phase C will add their routes (report form, my complaints, community,
// tracking) without changing this layout contract.
const NAV_ITEMS = [
  { to: '/citizen', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/citizen', label: 'Report Issue', icon: Camera, end: true },
  { to: '/citizen', label: 'My Complaints', icon: ClipboardList, end: true },
  { to: '/citizen', label: 'Community Issues', icon: Users, end: true },
  { to: '/citizen', label: 'Track Status', icon: SearchCheck, end: true },
];

const ACTIONS = [
  { icon: Camera, title: 'Report Issue', text: 'Send a photo + location report. Duplicate suggestions will help you support an existing issue instead of creating a new one.' },
  { icon: ClipboardList, title: 'My Complaints', text: 'Everything you have reported, with live status from open to resolved.' },
  { icon: Users, title: 'Community Issues', text: 'Browse issues near you and vote to raise their priority.' },
  { icon: SearchCheck, title: 'Track Status', text: 'Follow a complaint through its full status history.' },
];

export default function CitizenDashboard() {
  const { user } = useAuth();
  const firstName = user?.name?.split(' ')[0] || 'there';

  return (
    <DashboardLayout
      items={NAV_ITEMS}
      title={`Welcome, ${firstName}`}
      subtitle="Report civic issues, support your community, and track every fix."
    >
      <div className="stat-grid">
        <StatCard icon={ClipboardList} label="My complaints" pending hint="Complaint API — Phase C" />
        <StatCard icon={Loader2} label="Open / in review" pending hint="Complaint API — Phase C" />
        <StatCard icon={SearchCheck} label="Resolved" pending hint="Complaint API — Phase C" />
      </div>

      <PendingNotice>
        Complaint reporting, photo uploads, duplicate suggestions, and tracking are being
        built in Phase C. Nothing here is simulated — your real complaints will appear once
        that API is integrated.
      </PendingNotice>

      <div className="grid-cards">
        {ACTIONS.map(({ icon: Icon, title, text }) => (
          <article className="card feature-card" key={title}>
            <div className="feature-icon"><Icon size={22} /></div>
            <h3>{title}</h3>
            <p className="muted">{text}</p>
            <span className="badge badge-pending">Coming in Phase C</span>
          </article>
        ))}
      </div>

      <EmptyState
        icon={Inbox}
        title="No complaints yet"
        message="When the complaint API is integrated, your reports will be listed here. Until then, this space stays honestly empty — no placeholder records."
        pending
      />
    </DashboardLayout>
  );
}
