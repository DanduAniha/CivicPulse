import { useEffect, useState } from 'react';
import {
  LayoutDashboard, Camera, ClipboardList, Users, SearchCheck,
  Loader2, CheckCircle2, Plus,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../components/dashboard/DashboardLayout';
import StatCard from '../components/dashboard/StatCard';
import ComplaintList from '../components/complaints/ComplaintList';
import ComplaintDetail from '../components/complaints/ComplaintDetail';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const NAV_ITEMS = [
  { key: 'citizen-overview', to: '/citizen', label: 'Overview', icon: LayoutDashboard },
  { key: 'citizen-report', to: '/citizen/report', label: 'Report Issue', icon: Camera },
  { key: 'citizen-my', to: '/citizen/my-complaints', label: 'My Complaints', icon: ClipboardList },
  { key: 'citizen-community', to: '/citizen/community', label: 'Community Issues', icon: Users },
  { key: 'citizen-track', to: '/citizen/track', label: 'Track Status', icon: SearchCheck },
];

const ACTIONS = [
  { icon: ClipboardList, title: 'My Complaints', text: 'Everything you have reported, with live status from open to resolved.', to: '/citizen/my-complaints' },
  { icon: Users, title: 'Community Issues', text: 'Browse issues near you and vote to raise their priority.', to: '/citizen/community' },
  { icon: SearchCheck, title: 'Track Status', text: 'Follow any complaint through its full status history.', to: '/citizen/track' },
];

export default function CitizenDashboard() {
  const { user } = useAuth();
  const firstName = user?.name?.split(' ')[0] || 'there';
  const [stats, setStats] = useState(null); // null = loading
  const [selected, setSelected] = useState(null);

  // Real counts from this citizen's own complaints (GET /complaints/mine).
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { data } = await api.get('/complaints/mine', { params: { page: 1, limit: 50 } });
        if (cancelled) return;
        const list = data.complaints || [];
        setStats({
          total: data.total ?? list.length,
          pending: list.filter((c) => ['open', 'in_review'].includes(c.status)).length,
          resolved: list.filter((c) => c.status === 'resolved').length,
        });
      } catch {
        if (!cancelled) setStats({ total: 0, pending: 0, resolved: 0 });
      }
    })();
    return () => { cancelled = true; };
  }, []);

  return (
    <DashboardLayout
      items={NAV_ITEMS}
      title={`Welcome, ${firstName}`}
      subtitle="Report civic issues, support your community, and track every fix."
      actions={
        <Link to="/citizen/report" className="btn btn-primary">
          <Plus size={16} /> Report Issue
        </Link>
      }
    >
      <section className="action-hero">
        <div>
          <h2>See something that needs fixing?</h2>
          <p>
            Report it with a photo and location. CivicPulse checks for nearby duplicates
            and routes it to the right department.
          </p>
        </div>
        <Link to="/citizen/report" className="btn btn-lg">
          <Camera size={18} /> Report an issue
        </Link>
      </section>

      <div className="stat-grid">
        <StatCard icon={ClipboardList} label="My complaints" value={stats ? stats.total : '…'} hint="Your reports" />
        <StatCard icon={Loader2} label="Open / in review" value={stats ? stats.pending : '…'} hint="Awaiting action" tone="amber" />
        <StatCard icon={CheckCircle2} label="Resolved" value={stats ? stats.resolved : '…'} hint="Closed successfully" tone="green" />
      </div>

      <div className="grid-cards" style={{ marginBottom: '1.25rem' }}>
        {ACTIONS.map(({ icon: Icon, title, text, to }) => (
          <Link key={title} to={to} className="card feature-card feature-link">
            <div className="feature-icon"><Icon size={21} /></div>
            <h3>{title}</h3>
            <p className="muted">{text}</p>
          </Link>
        ))}
      </div>

      <section className="card panel">
        <div className="panel-head">
          <div>
            <h2><ClipboardList size={18} /> My recent complaints</h2>
            <p className="panel-sub">Your latest reports, most urgent first. Click a card for full history.</p>
          </div>
          <Link to="/citizen/my-complaints" className="btn btn-outline btn-sm">View all</Link>
        </div>
        <ComplaintList
          fetchPage={async (params) => (await api.get('/complaints/mine', { params })).data}
          onSelect={setSelected}
          emptyTitle="No complaints yet"
          emptyMessage="Use “Report an issue” to submit your first complaint — it will appear here with live status."
        />
      </section>

      {selected && <ComplaintDetail complaint={selected} onClose={() => setSelected(null)} />}
    </DashboardLayout>
  );
}
