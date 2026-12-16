import { useState } from 'react';
import { Building2, Loader2 } from 'lucide-react';
import { CATEGORY_DEPARTMENTS } from './complaintMeta';
import api, { apiErrorMessage } from '../../services/api';

const DEPARTMENTS = [
  'roads', 'sanitation', 'water', 'streetlights', 'drainage'
];

export default function DepartmentAssignment({ complaint, onChange }) {
  const [department, setDepartment] = useState(
    complaint.assignedDepartment ||
    CATEGORY_DEPARTMENTS[complaint.category] || ''
  );

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const locked = ['resolved', 'closed'].includes(complaint.status);

  async function assign() {
    setBusy(true);
    setError('');
    setSuccess('');

    try {
      const { data } = await api.patch(
        `/complaints/workflow/${complaint._id}/assign`,
        { department }
      );

      setSuccess(data.message);
      onChange?.(data.complaint);
    } catch (err) {
      setError(apiErrorMessage(err, 'Assignment failed'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section style={{ marginTop: '1.5rem' }}>
      <h3>Department assignment</h3>

      <p className="muted">
        Current department: {complaint.assignedDepartment || 'Not assigned'}
      </p>

      <label className="field">
        <span>Select department</span>

        <select
          value={department}
          disabled={busy || locked}
          onChange={e => setDepartment(e.target.value)}
        >
          <option value="">Select department</option>

          {DEPARTMENTS.map(d => (
            <option key={d} value={d}>
              {d.charAt(0).toUpperCase() + d.slice(1)}
            </option>
          ))}
        </select>
      </label>

      <button
        type="button"
        className="btn btn-primary"
        disabled={
          !department || busy || locked ||
          department === complaint.assignedDepartment
        }
        onClick={assign}
        style={{ marginTop: '0.8rem' }}
      >
        {busy
          ? <Loader2 size={16} className="spin" />
          : <Building2 size={16} />}

        {locked ? 'Assignment closed' : 'Assign department'}
      </button>

      {success && <p className="alert alert-success">{success}</p>}
      {error && <p className="alert alert-error">{error}</p>}
    </section>
  );
}