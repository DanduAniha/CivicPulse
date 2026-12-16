import { useCallback, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

import {
  LayoutDashboard,
  ClipboardList,
  Loader2,
  CheckCircle2,
  Building2,
} from 'lucide-react';

import DashboardLayout from '../components/dashboard/DashboardLayout';
import StatCard from '../components/dashboard/StatCard';
import ComplaintList from '../components/complaints/ComplaintList';
import ComplaintDetail from '../components/complaints/ComplaintDetail';
import { useAuth } from '../context/AuthContext';
import api, { apiErrorMessage } from '../services/api';

const NAV_ITEMS = [
  {
    key: 'officer-overview',
    to: '/officer',
    label: 'Overview',
    icon: LayoutDashboard,
  },
  {
    key: 'officer-assigned',
    to: '/officer/assigned',
    label: 'Assigned Complaints',
    icon: ClipboardList,
  },
  {
    key: 'officer-pending',
    to: '/officer/pending',
    label: 'Pending Issues',
    icon: Loader2,
  },
  {
    key: 'officer-resolved',
    to: '/officer/resolved',
    label: 'Resolved Issues',
    icon: CheckCircle2,
  },
];

export default function OfficerDashboard() {
  const { user } = useAuth();
  const { pathname } = useLocation();

  const section = pathname.split('/')[2] || 'overview';
  const department = user?.department || '';

  const [selected, setSelected] = useState(null);
  const [counts, setCounts] = useState(null);
  const [error, setError] = useState('');

  const queue =
    section === 'pending' ? 'pending' :
    section === 'resolved' ? 'resolved' :
    'assigned';

  const fetchComplaints = useCallback(
    async (params) => {
      const { data } = await api.get(
        '/complaints/workflow/assigned',
        {
          params: { ...params, queue },
          timeout: 15000,
        }
      );

      return data;
    },
    [queue]
  );

  useEffect(() => {
    setSelected(null);
  }, [section]);

  useEffect(() => {
    if (section !== 'overview') return;

    let cancelled = false;

    async function loadCounts() {
      setError('');

      try {
        const endpoint = '/complaints/workflow/assigned';

        const [assigned, pending, resolved] = await Promise.all([
          api.get(endpoint, {
            params: { limit: 1, queue: 'assigned' }
          }),

          api.get(endpoint, {
            params: { limit: 1, queue: 'pending' }
          }),

          api.get(endpoint, {
            params: { limit: 1, queue: 'resolved' }
          }),
        ]);

        if (!cancelled) {
          setCounts({
            assigned: assigned.data.total,
            pending: pending.data.total,
            resolved: resolved.data.total,
          });
        }
      } catch (err) {
        if (!cancelled) {
          setError(apiErrorMessage(err, 'Could not load department counts'));
        }
      }
    }

    loadCounts();

    return () => {
      cancelled = true;
    };
  }, [section, department]);

  const titles = {
    overview: 'Department dashboard',
    assigned: 'Assigned complaints',
    pending: 'Pending issues',
    resolved: 'Resolved issues',
  };

  const departmentLabel = department
    ? department.charAt(0).toUpperCase() + department.slice(1)
    : 'Unassigned';

  return (
    <DashboardLayout
      items={NAV_ITEMS}
      title={titles[section] || titles.overview}
      subtitle={`Welcome, ${user?.name}. Manage complaints assigned to your department.`}
    >
      <section className="card dept-banner">
        <div className="dept-banner-icon">
          <Building2 size={26} />
        </div>

        <div>
          <h2>{departmentLabel} department</h2>
          <p className="muted">
            Complaints assigned to your department, highest priority first.
          </p>
        </div>
      </section>

      {section === 'overview' && (
        <div className="stat-grid">
          <StatCard
            icon={ClipboardList}
            label="Assigned complaints"
            value={counts?.assigned ?? '…'}
          />

          <StatCard
            icon={Loader2}
            label="Pending issues"
            value={counts?.pending ?? '…'}
            tone="amber"
          />

          <StatCard
            icon={CheckCircle2}
            label="Resolved issues"
            value={counts?.resolved ?? '…'}
            tone="green"
          />
        </div>
      )}

      {error && <p className="alert alert-error">{error}</p>}

      <ComplaintList
        key={section}
        fetchPage={fetchComplaints}
        onSelect={setSelected}
        showStatusFilter={queue === 'assigned'}
        emptyTitle="No complaints in this queue"
        emptyMessage="Complaints assigned to your department will appear here."
      />

      {selected && (
        <ComplaintDetail
          complaint={selected}
          onClose={() => setSelected(null)}
        />
      )}
    </DashboardLayout>
  );
}