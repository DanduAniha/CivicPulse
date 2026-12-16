import { useEffect, useMemo, useState } from 'react';
import {
  LayoutDashboard, Users, BarChart3, UserPlus, Search, Building2,
  Loader2, AlertCircle, CheckCircle2, Ban, UserCheck, Eye, EyeOff,
  RefreshCw, X, ClipboardList,
} from 'lucide-react';
import DashboardLayout from '../components/dashboard/DashboardLayout';
import StatCard from '../components/dashboard/StatCard';
import EmptyState from '../components/dashboard/EmptyState';
import PendingNotice from '../components/dashboard/PendingNotice';
import Modal from '../components/dashboard/Modal';
import ActionMenu from '../components/dashboard/ActionMenu';
import ComplaintList from '../components/complaints/ComplaintList';
import ComplaintDetail from '../components/complaints/ComplaintDetail';
import { CATEGORY_DEPARTMENTS, categoryLabel, STATUS_LABELS, STATUS_TONES } from '../components/complaints/complaintMeta';
import { useAuth } from '../context/AuthContext';
import api, { apiErrorMessage } from '../services/api';

const DEPARTMENTS = ['roads', 'sanitation', 'water', 'streetlights', 'drainage'];

// Unique sidebar destinations → exactly one item highlights at a time.
const NAV_ITEMS = [
  { key: 'admin-overview', to: '/admin', label: 'Overview', icon: LayoutDashboard },
  { key: 'admin-officers', to: '/admin/officers', label: 'Officers', icon: Users },
  { key: 'admin-complaints', to: '/admin/complaints', label: 'Complaints', icon: ClipboardList },
  { key: 'admin-analytics', to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
];

function capitalize(value = '') {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function OfficerForm({ onCreated, onClose }) {
  const initialForm = {
    name: '',
    email: '',
    password: '',
    confirm: '',
    department: 'roads',
  };

  const [form, setForm] = useState(initialForm);
  const [touched, setTouched] = useState({});
  const [serverError, setServerError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [showRules, setShowRules] = useState(false);

  const rules = [
    {
      label: 'At least 12 characters',
      valid: [...form.password].length >= 12,
    },
    {
      label: 'One uppercase letter',
      valid: /[A-Z]/.test(form.password),
    },
    {
      label: 'One lowercase letter',
      valid: /[a-z]/.test(form.password),
    },
    {
      label: 'One number',
      valid: /[0-9]/.test(form.password),
    },
    {
      label: 'One special character',
      valid: /[^A-Za-z0-9\s]/.test(form.password),
    },
  ];

  const score = rules.filter(rule => rule.valid).length;

  const tooLong =
    new TextEncoder().encode(form.password).length > 72;

  const passwordValid = score === 5 && !tooLong;

  const passwordsMatch =
    form.confirm.length > 0 &&
    form.confirm === form.password;

  const validName =
    form.name.trim().length >= 2 &&
    form.name.trim().length <= 50;

  const validEmail =
    /^\S+@\S+\.\S+$/.test(form.email.trim());

  const canSubmit =
    validName &&
    validEmail &&
    passwordValid &&
    passwordsMatch &&
    DEPARTMENTS.includes(form.department) &&
    !submitting;

  const set = (key) => (e) => {
    const value = e.target.value;

    setForm(previous => ({
      ...previous,
      [key]: value,
    }));

    setServerError('');
    setSuccess('');
  };

  const touch = (key) => () => {
    setTouched(previous => ({
      ...previous,
      [key]: true,
    }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();

    if (!canSubmit) return;

    setSubmitting(true);
    setServerError('');
    setSuccess('');

    try {
      const { data } = await api.post('/admin/officers', {
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        department: form.department,
      });

      setSuccess(data.message || 'Officer created successfully.');
      setForm(initialForm);
      setTouched({});
      setShowRules(false);
      setShowPassword(false);
      setShowConfirm(false);

      onCreated(data.officer);
    } catch (error) {
      setServerError(
        apiErrorMessage(error, 'Could not create officer.')
      );
    } finally {
      setSubmitting(false);
    }
  };

  function passwordField(key, label, visible, toggle) {
    return (
      <div className="field">
        <label htmlFor={`officer-${key}`} style={{ fontWeight: 600 }}>
          {label}
        </label>

        <div className="input-wrap">
          <input
            id={`officer-${key}`}
            type={visible ? 'text' : 'password'}
            autoComplete="new-password"
            value={form[key]}
            onChange={set(key)}
            onFocus={() => setShowRules(true)}
            onBlur={touch(key)}
            className="input-with-toggle"
            placeholder={key === 'password'
              ? 'Create password'
              : 'Repeat password'}
            aria-invalid={
              key === 'password'
                ? Boolean(touched.password && !passwordValid)
                : Boolean(touched.confirm && !passwordsMatch)
            }
          />

          <button
            type="button"
            className="password-toggle"
            onClick={toggle}
            aria-label={`${visible ? 'Hide' : 'Show'} ${label.toLowerCase()}`}
          >
            {visible ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate>
      {serverError && (
        <div className="alert alert-error" role="alert">
          <AlertCircle size={16} />
          <span>{serverError}</span>
        </div>
      )}

      {success && (
        <div className="alert alert-success" role="status">
          <CheckCircle2 size={16} />
          <span>{success}</span>
        </div>
      )}

      <div className="form-grid" style={{ marginTop: '0.5rem' }}>
        <label className="field">
          <span>Full name</span>
          <input
            type="text"
            autoComplete="off"
            value={form.name}
            maxLength={50}
            onChange={set('name')}
            onBlur={touch('name')}
            placeholder="Officer name"
          />

          {touched.name && !validName && (
            <small className="field-error">
              Name must contain 2–50 characters.
            </small>
          )}
        </label>

        <label className="field">
          <span>Email</span>
          <input
            type="email"
            autoComplete="off"
            value={form.email}
            onChange={set('email')}
            onBlur={touch('email')}
            placeholder="officer@example.com"
          />

          {touched.email && !validEmail && (
            <small className="field-error">
              Enter a valid email address.
            </small>
          )}
        </label>

        {passwordField(
          'password',
          'Password',
          showPassword,
          () => setShowPassword(v => !v)
        )}

        {passwordField(
          'confirm',
          'Confirm password',
          showConfirm,
          () => setShowConfirm(v => !v)
        )}

        {(showRules || form.password.length > 0) && (
          <div style={{
            gridColumn: '1 / -1',
            padding: '12px',
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '8px',
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginBottom: '10px',
              fontSize: '13px',
            }}>
              <strong>Password requirements</strong>
              <span>{score}/5 met</span>
            </div>

            <div style={{
              display: 'flex',
              gap: '5px',
              marginBottom: '12px',
            }}>
              {rules.map((rule, index) => (
                <div
                  key={rule.label}
                  style={{
                    flex: 1,
                    height: '5px',
                    borderRadius: '4px',
                    background: index < score
                      ? passwordValid
                        ? '#16a34a'
                        : score >= 3 ? '#eab308' : '#ef4444'
                      : '#e2e8f0',
                  }}
                />
              ))}
            </div>

            {rules.map(rule => (
              <div key={rule.label} style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                marginBottom: '6px',
                fontSize: '12px',
                color: rule.valid ? '#15803d' : '#64748b',
              }}>
                {rule.valid
                  ? <CheckCircle2 size={15} />
                  : <span style={{
                      width: '15px',
                      height: '15px',
                      border: '1px solid currentColor',
                      borderRadius: '50%',
                    }} />}

                {rule.label}
              </div>
            ))}

            {tooLong && (
              <small className="field-error">
                Password exceeds 72 bytes.
              </small>
            )}

            {(form.confirm.length > 0 || touched.confirm) && (
              <p aria-live="polite" style={{
                marginTop: '8px',
                fontSize: '12px',
                color: passwordsMatch ? '#15803d' : '#dc2626',
              }}>
                {passwordsMatch
                  ? 'Passwords match'
                  : 'Passwords do not match'}
              </p>
            )}
          </div>
        )}

        <label className="field">
          <span>Department</span>

          <select
            value={form.department}
            onChange={set('department')}
          >
            {DEPARTMENTS.map(d => (
              <option key={d} value={d}>
                {capitalize(d)}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="modal-actions">
        <button
          type="button"
          className="btn btn-outline"
          onClick={onClose}
          disabled={submitting}
        >
          Cancel
        </button>

        <button
          type="submit"
          className="btn btn-primary"
          disabled={!canSubmit}
        >
          {submitting
            ? <><Loader2 size={16} className="spin" /> Creating…</>
            : <><UserPlus size={16} /> Create officer</>}
        </button>
      </div>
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
      onStatusChange(null, apiErrorMessage(error, 'Status update failed.'));
    } finally {
      setBusy(false);
      setConfirming(false);
    }
  };

  return (
    <tr>
      <td>
        <div className="cell-main">{officer.name}</div>
        <div className="cell-sub">{officer.email}</div>
      </td>
      <td>
        <span className="badge badge-dept">{capitalize(officer.department || '') || '—'}</span>
      </td>
      <td>
        <span className={`badge ${isActive ? 'badge-active' : 'badge-inactive'}`}>
          <span className="dot" /> {capitalize(officer.status)}
        </span>
      </td>
      <td>
        <div className="row-actions" style={{ justifyContent: 'flex-end' }}>
          {confirming ? (
            <>
              <span className="muted small">Deactivate officer?</span>
              <button type="button" className="btn btn-danger btn-sm" disabled={busy}
                onClick={() => changeStatus('inactive')}>
                {busy ? <Loader2 size={14} className="spin" /> : 'Confirm'}
              </button>
              <button type="button" className="btn btn-outline btn-sm" disabled={busy}
                onClick={() => setConfirming(false)}>Cancel</button>
            </>
          ) : (
            <ActionMenu label={`Actions for ${officer.name}`}>
              {isActive ? (
                <button type="button" className="menu-item danger" onClick={() => setConfirming(true)}>
                  <Ban size={15} /> Deactivate
                </button>
              ) : (
                <button type="button" className="menu-item" disabled={busy}
                  onClick={() => changeStatus('active')}>
                  {busy ? <Loader2 size={15} className="spin" /> : <UserCheck size={15} />} Activate
                </button>
              )}
            </ActionMenu>
          )}
        </div>
      </td>
    </tr>
  );
}

export default function AdminDashboard({ section = 'overview' }) {
  const { user } = useAuth();
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [officers, setOfficers] = useState(null); // null = loading
  const [loadError, setLoadError] = useState('');
  const [actionError, setActionError] = useState('');
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [createOpen, setCreateOpen] = useState(false);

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
    // Keep the modal open to show the success message; user closes it.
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

  const total = officers ? officers.length : 0;
  const activeCount = (officers || []).filter((o) => o.status === 'active').length;
  const inactiveCount = (officers || []).filter((o) => o.status === 'inactive').length;

  const sectionTitle = section === 'officers' ? 'Officers' : section === 'complaints' ? 'Complaints' : 'Admin dashboard';

  return (
    <DashboardLayout
      items={NAV_ITEMS}
      title={sectionTitle}
      subtitle={`Welcome back, ${user?.name?.split(' ')[0]}. ${
        section === 'officers' ? 'Manage department officer accounts.' :
        section === 'complaints' ? 'Review citizen complaints with suggested departments.' :
        'Manage department officers below.'
      }`}
      section={section === 'overview' ? undefined : section}
      actions={
        section !== 'complaints' ? (
          <button type="button" className="btn btn-primary" onClick={() => setCreateOpen(true)}>
            <UserPlus size={16} /> Add Officer
          </button>
        ) : undefined
      }
    >
      <>
      {section !== 'complaints' && (
        <div className="stat-grid">
          <StatCard icon={Users} label="Total officers" value={officers ? total : '…'} />
          <StatCard icon={UserCheck} label="Active" value={officers ? activeCount : '…'} tone="green" />
          <StatCard icon={Ban} label="Inactive" value={officers ? inactiveCount : '…'} tone="red" />
        </div>
      )}

      {section === 'overview' && (
      <section className="card panel">
        <div className="panel-head">
          <div>
            <h2><Building2 size={18} /> Department overview</h2>
            <p className="panel-sub">Officers per department, counted live from the API.</p>
          </div>
        </div>
        <div className="dept-grid">
          {DEPARTMENTS.map((d) => (
            <button
              key={d}
              type="button"
              className="card dept-card"
              style={{ textAlign: 'left', cursor: 'pointer', font: 'inherit' }}
              onClick={() => setDeptFilter(d)}
              aria-label={`Filter officers by ${capitalize(d)} department`}
            >
              <div className="dept-card-top">
                <span className="dept-card-name"><Building2 size={16} /> {capitalize(d)}</span>
              </div>
              <div className="dept-count">{officers ? deptCounts[d] : '…'}</div>
              <div className="dept-card-foot">officer{deptCounts[d] === 1 ? '' : 's'} assigned</div>
            </button>
          ))}
        </div>
      </section>
      )}

      {section !== 'complaints' && (
      <section className="card panel">
        <div className="panel-head">
          <div>
            <h2><Users size={18} /> Department officers</h2>
            <p className="panel-sub">Search, filter, activate or deactivate officer accounts.</p>
          </div>
          <button type="button" className="btn btn-outline btn-sm" onClick={loadOfficers}>
            <RefreshCw size={14} /> Refresh
          </button>
        </div>

        {actionError && (
          <div className="alert alert-error" role="alert" style={{ marginTop: 0 }}>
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
              <option key={d} value={d}>{capitalize(d)}</option>
            ))}
          </select>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} aria-label="Filter by status">
            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
          {(deptFilter !== 'all' || statusFilter !== 'all' || search) && (
            <button type="button" className="btn btn-ghost btn-sm"
              onClick={() => { setDeptFilter('all'); setStatusFilter('all'); setSearch(''); }}>
              <X size={14} /> Clear filters
            </button>
          )}
        </div>

        {officers === null ? (
          <div className="page-loading"><Loader2 size={26} className="spin" /></div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Users}
            title={officers.length === 0 ? 'No officers yet' : 'No officers match your filters'}
            message={officers.length === 0
              ? 'Use “Add Officer” to create the first department officer account.'
              : 'Try a different search term or clear the filters.'}
          />
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr><th>Officer</th><th>Department</th><th>Status</th><th style={{ textAlign: 'right' }}>Actions</th></tr>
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
      )}

      {section === 'complaints' && (
      <section className="card panel" id="admin-complaints">
        <div className="panel-head">
          <div>
            <h2><ClipboardList size={18} /> Complaints</h2>
            <p className="panel-sub">
              Submitted complaints with suggested departments. Actual assignment stays under
              admin control and arrives in Phase D.
            </p>
          </div>
        </div>
        <ComplaintList
          fetchPage={async (params) => (await api.get('/admin/complaints', { params })).data}
          onSelect={(c) => setSelectedComplaint({
            ...c,
            suggestedDepartment: CATEGORY_DEPARTMENTS[c.category] || null,
          })}
          emptyTitle="No complaints submitted yet"
          emptyMessage="Citizen reports will appear here with search, filters, photos and suggested departments."
        />
      </section>
      )}

      <PendingNotice>
        Complaint analytics (volume by status, priority distribution, resolution times) arrive
        in Phase E. Officer and complaint counts above are live from the API. Department
        assignment is admin-controlled in Phase D — suggestions are shown, not auto-applied.
      </PendingNotice>

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Add department officer"
        icon={UserPlus}
        subtitle="The officer signs in with the email and password you set here."
      >
        <OfficerForm onCreated={handleCreated} onClose={() => setCreateOpen(false)} />
      </Modal>

      {selectedComplaint && (
        <ComplaintDetail
          complaint={selectedComplaint}
          onClose={() => setSelectedComplaint(null)}
          showReporter
          onAssignmentChange={(updated) => {
            setSelectedComplaint(current =>
              current?._id === updated._id
                ? { ...current, assignedDepartment: updated.assignedDepartment }
                : current
            );
          }}
        />
      )}
      </>
    </DashboardLayout>
  );
}