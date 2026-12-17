import { useCallback, useEffect, useState } from 'react';

import {
  LayoutDashboard, Users, ClipboardList,
  BarChart3, CheckCircle2, Loader2,
  RefreshCw, AlertCircle, Star,
} from 'lucide-react';

import DashboardLayout from '../components/dashboard/DashboardLayout';
import StatCard from '../components/dashboard/StatCard';
import api, { apiErrorMessage } from '../services/api';

const NAV_ITEMS = [
  {
    key: 'admin-overview',
    to: '/admin',
    label: 'Overview',
    icon: LayoutDashboard,
  },
  {
    key: 'admin-officers',
    to: '/admin/officers',
    label: 'Officers',
    icon: Users,
  },
  {
    key: 'admin-complaints',
    to: '/admin/complaints',
    label: 'Complaints',
    icon: ClipboardList,
  },
  {
    key: 'admin-analytics',
    to: '/admin/analytics',
    label: 'Analytics',
    icon: BarChart3,
  },
];

function label(value) {
  return value
    .replaceAll('_', ' ')
    .replace(/\b\w/g, c => c.toUpperCase());
}

function BarChart({ title, values = {} }) {
  const max = Math.max(1, ...Object.values(values));

  return (
    <section className="card panel">
      <h2>{title}</h2>

      {Object.entries(values).map(([name, count]) => (
        <div key={name} style={{ margin: '1rem 0' }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            marginBottom: '0.4rem',
          }}>
            <span>{label(name)}</span>
            <strong>{count}</strong>
          </div>

          <div style={{
            height: 12,
            background: '#e2e8f0',
            borderRadius: 8,
            overflow: 'hidden',
          }}>
            <div style={{
              width: `${count / max * 100}%`,
              height: '100%',
              background: '#0f766e',
              borderRadius: 8,
            }} />
          </div>
        </div>
      ))}
    </section>
  );
}

export default function AdminAnalytics() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const response = await api.get(
        '/complaints/resolution/analytics',
        { timeout: 15000 }
      );

      setData(response.data);
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not load analytics'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <DashboardLayout
      items={NAV_ITEMS}
      title="Complaint analytics"
      subtitle="Monitor department performance and civic issues."
      actions={
        <button
          className="btn btn-outline"
          type="button"
          disabled={loading}
          onClick={load}
        >
          <RefreshCw size={16} /> Refresh
        </button>
      }
    >
      {error && (
        <p className="alert alert-error" role="alert">
          {error}
        </p>
      )}

      {loading ? (
        <div className="page-loading">
          <Loader2 size={26} className="spin" />
        </div>
      ) : data && (
        <>
          <div className="stat-grid">
            <StatCard
              icon={ClipboardList}
              label="Total complaints"
              value={data.total}
            />

            <StatCard
              icon={AlertCircle}
              label="Pending complaints"
              value={data.pending}
              tone="amber"
            />

            <StatCard
              icon={CheckCircle2}
              label="Resolved & closed"
              value={data.resolved}
              tone="green"
            />

            <StatCard
              icon={BarChart3}
              label="Resolution rate"
              value={`${data.resolutionRate}%`}
            />

            <StatCard
              icon={Star}
              label="Citizen satisfaction"
              value={
                data.averageRating == null
                  ? 'No ratings'
                  : `${data.averageRating}/5`
              }
              hint={`${data.feedbackCount || 0} ratings received`}
              tone="amber"
            />
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: '1rem',
          }}>
            <BarChart
              title="Complaints by status"
              values={data.byStatus}
            />

            <BarChart
              title="Complaints by department"
              values={data.byDepartment}
            />
          </div>

          <section
            className="card panel"
            style={{ marginTop: '1.5rem' }}
          >
            <h2>Highest priority pending complaints</h2>

            {data.priorityComplaints.length === 0 ? (
              <p className="muted">No pending complaints.</p>
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Complaint</th>
                      <th>Department</th>
                      <th>Support</th>
                      <th>Priority</th>
                    </tr>
                  </thead>

                  <tbody>
                    {data.priorityComplaints.map(c => (
                      <tr key={c._id}>
                        <td>{c.title}</td>
                        <td>
                          {label(c.assignedDepartment || 'unassigned')}
                        </td>
                        <td>{c.voteCount}</td>
                        <td>
                          <span className="badge badge-warn">
                            {c.priorityScore}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </DashboardLayout>
  );
}