import { useEffect, useMemo, useState } from 'react';
import {
  LayoutDashboard, Users, BarChart3, UserPlus, Search, Building2,
  Loader2, AlertCircle, CheckCircle2, Ban, UserCheck, Eye, EyeOff,
} from 'lucide-react';
import DashboardLayout from '../components/dashboard/DashboardLayout';
import StatCard from '../components/dashboard/StatCard';
import EmptyState from '../components/dashboard/EmptyState';
import PendingNotice from '../components/dashboard/PendingNotice';
import { useAuth } from '../context/AuthContext';
import api, { apiErrorMessage } from '../services/api';

const DEPARTMENTS = ['roads', 'sanitation', 'water', 'streetlights', 'drainage'];

const NAV_ITEMS = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin', label: 'Officers', icon: Users, end: true },
  { to: '/admin', label: 'Analytics', icon: BarChart3, end: true },
];

function OfficerForm({ onCreated }) {
  const [form, setForm] = useState({ name: '', email: '', password: '', department: 'roads' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Name is required.';
    else if (form.name.trim().length < 2) next.name = 'Name must be at least 2 characters.';
    if (!form.email.trim()) next.email = 'Email is required.';
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = 'Enter a valid email address.';
    if (!form.password) next.password = 'Password is required.';
    else if (form.password.length < 12) next.password = 'Officer passwords must be at least 12 characters.';
    if (!DEPARTMENTS.includes(form.department)) next.department = 'Select a valid department.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    setSuccess('');
    if (!validate()) return;
    setSubmitting(true);
    try {
      const { data } = await api.post('/admin/officers', {
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        department: form.department,
      });
      setSuccess(data.message || 'Officer created successfully.');
      setForm({ name: '', email: '', password: '', department: 'roads' });
      onCreated(data.officer);
    } catch (error) {
      setServerError(apiErrorMessage(error, 'Could not create officer.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="card panel" onSubmit={onSubmit} noValidate>
      <h2><UserPlus size={18} /> Create department officer</h2>
      <p className="muted small">The officer signs in with the email and password you set here.</p>

      {serverError && (
        <div className="alert alert-error" role="alert">
          <AlertCircle size={16} /> <span>{serverError}</span>
        </div>
      )}
      {success && (
        <div className="alert alert-success" role="status">
          <CheckCircle2 size={16} /> <span>{success}</span>
        </div>
      )}

      <div className="form-grid">
        <label className="field">
          <span>Full name</span>
          <input type="text" autoComplete="off" value={form.name} onChange={set('name')}
            placeholder="Officer name" aria-invalid={Boolean(errors.name)} />
          {errors.name && <small className="field-error">{errors.name}</small>}
        </label>

        <label className="field">
          <span>Email</span>
          <input type="email" autoComplete="off" value={form.email} onChange={set('email')}
            placeholder="officer@example.com" aria-invalid={Boolean(errors.email)} />
          {errors.email && <small className="field-error">{errors.email}</small>}
        </label>

        <label className="field">
          <span>Password (min. 12 characters)</span>
          <div className="input-wrap">
            <input type={showPassword ? 'text' : 'password'} autoComplete="new-password"
              value={form.password} onChange={set('password')} className="input-with-toggle"
              placeholder="Strong password" aria-invalid={Boolean(errors.password)} />
            <button type="button" className="password-toggle"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}>
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          {errors.password && <small className="field-error">{errors.password}</small>}
        </label>

        <label className="field">
          <span>Department</span>
          <select value={form.department} onChange={set('department')} aria-invalid={Boolean(errors.department)}>
            {DEPARTMENTS.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
          {errors.department && <small className="field-error">{errors.department}</small>}
        </label>
      </div>

      <button type="submit" className="btn btn-primary" disabled={submitting}>
        {submitting ? <><Loader2 size={16} className="spin" /> Creating…</> : <><UserPlus size={16} /> Create officer</>}
      </button>
    </form>
  );
}

function OfficerRow({ officer, onStatusChange }) {
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const isActive = officer.status === 'active';

  const changeStatus = async (status) => {
    setBusy(true);
    try {
      const { data } = await api.patch(`/admin/officers/${officer._id}/status`, { status });
      onStatusChange(data.officer);
    } catch (error) {
      // Surface via the dashboard list handler; keep row interactive.
      onStatusChange(null, apiErrorMessage(error, 'Status update failed.'));
    } finally {
      setBusy(false);
      setConfirming(false);
    }
  };

  return (
    <tr>
      <td>
        <strong>{officer.name}</strong>
        <div className="muted small">{officer.email}</div>
      </td>
      <td className="capitalize">{officer.department || '—'}</td>
      <td>
        <span className={`badge ${isActive ? 'badge-active' : 'badge-inactive'}`}>
          {officer.status}
        </span>
      </td>
      <td className="row-actions">
        {isActive ? (
          confirming ? (
            <>
              <span className="muted small">Deactivate?</span>
              <button type="button" className="btn btn-danger btn-sm" disabled={busy}
                onClick={() => changeStatus('inactive')}>
                {busy ? <Loader2 size={14} className="spin" /> : 'Confirm'}
              </button>
              <button type="button" className="btn btn-ghost btn-sm" disabled={busy}
                onClick={() => setConfirming(false)}>Cancel</button>
            </>
          ) : (
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setConfirming(true)}>
              <Ban size={14} /> Deactivate
            </button>
          )
        ) : (
          <button type="button" className="btn btn-outline btn-sm" disabled={busy}
            onClick={() => changeStatus('active')}>
            {busy ? <Loader2 size={14} className="spin" /> : <><UserCheck size={14} /> Activate</>}
          </button>
        )}
      </td>
    </tr>
  );
}

export default function AdminDashboard() {
  const { user } = useAuth();
  const [officers, setOfficers] = useState(null); // null = loading
  const [loadError, setLoadError] = useState('');
  const [actionError, setActionError] = useState('');
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const loadOfficers = async () => {
    setLoadError('');
    try {
      const { data } = await api.get('/admin/officers');
      setOfficers(data.officers || []);
    } catch (error) {
      setOfficers([]);
      setLoadError(apiErrorMessage(error, 'Could not load officers.'));
    }
  };

  useEffect(() => {
    loadOfficers();
  }, []);

  const handleCreated = (officer) => {
    if (officer) setOfficers((list) => [officer, ...(list || [])]);
  };

  const handleStatusChange = (updated, error) => {
    if (error) {
      setActionError(error);
      return;
    }
    setActionError('');
    setOfficers((list) => (list || []).map((o) => (o._id === updated._id ? { ...o, ...updated } : o)));
  };

  const filtered = useMemo(() => {
    const list = officers || [];
    const q = search.trim().toLowerCase();
    return list.filter((o) =>
      (deptFilter === 'all' || o.department === deptFilter) &&
      (statusFilter === 'all' || o.status === statusFilter) &&
      (!q || o.name.toLowerCase().includes(q) || o.email.toLowerCase().includes(q))
    );
  }, [officers, search, deptFilter, statusFilter]);

  // Real counts from API data — never fabricated.
  const deptCounts = useMemo(() => {
    const counts = Object.fromEntries(DEPARTMENTS.map((d) => [d, 0]));
    (officers || []).forEach((o) => {
      if (counts[o.department] !== undefined) counts[o.department] += 1;
    });
    return counts;
  }, [officers]);

  const activeCount = (officers || []).filter((o) => o.status === 'active').length;

  return (
    <DashboardLayout
      items={NAV_ITEMS}
      title={`Welcome, ${user?.name?.split(' ')[0]}`}
      subtitle="Manage department officers and monitor CivicPulse from one place."
    >
      <div className="stat-grid">
        <StatCard icon={Users} label="Total officers" value={officers ? officers.length : '…'} />
        <StatCard icon={UserCheck} label="Active officers" value={officers ? activeCount : '…'} />
        {DEPARTMENTS.map((d) => (
          <StatCard key={d} icon={Building2} label={`${d} officers`} value={officers ? deptCounts[d] : '…'} />
        ))}
      </div>

      <OfficerForm onCreated={handleCreated} />

      <section className="card panel">
        <div className="panel-head">
          <h2><Users size={18} /> Department officers</h2>
          <button type="button" className="btn btn-ghost btn-sm" onClick={loadOfficers}>
            Refresh
          </button>
        </div>

        {actionError && (
          <div className="alert alert-error" role="alert">
            <AlertCircle size={16} /> <span>{actionError}</span>
          </div>
        )}
        {loadError && (
          <div className="alert alert-error" role="alert">
            <AlertCircle size={16} /> <span>{loadError}</span>
          </div>
        )}

        <div className="filter-bar">
          <label className="search-field">
            <Search size={16} className="input-icon" />
            <input type="search" value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or email…" aria-label="Search officers" />
          </label>
          <select value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)} aria-label="Filter by department">
            <option value="all">All departments</option>
            {DEPARTMENTS.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} aria-label="Filter by status">
            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        {officers === null ? (
          <div className="page-loading"><Loader2 size={26} className="spin" /></div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Users}
            title={officers.length === 0 ? 'No officers yet' : 'No officers match your filters'}
            message={officers.length === 0
              ? 'Create the first department officer with the form above.'
              : 'Try a different search term or clear the filters.'}
          />
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr><th>Officer</th><th>Department</th><th>Status</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {filtered.map((officer) => (
                  <OfficerRow key={officer._id} officer={officer} onStatusChange={handleStatusChange} />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <PendingNotice>
        Complaint analytics (volume by status, priority distribution, resolution times) arrive
        with the complaint APIs in Phase C/E. Officer counts above are live from the API.
      </PendingNotice>
    </DashboardLayout>
  );
}
