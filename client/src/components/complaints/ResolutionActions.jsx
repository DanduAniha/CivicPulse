import { useState } from 'react';
import { CheckCircle2, Loader2, RotateCcw } from 'lucide-react';
import api, { apiErrorMessage } from '../../services/api';

export default function ResolutionActions({
  complaint,
  user,
  onChange,
}) {
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const officer = user?.role === 'departmentOfficer';
  const citizen = user?.role === 'citizen';

  const officerAllowed =
    officer &&
    user.department === complaint.assignedDepartment &&
    ['open', 'in_review'].includes(complaint.status);

  const citizenAllowed =
    citizen && complaint.status === 'resolved';

  if (!officerAllowed && !citizenAllowed) return null;

  async function update(action) {
    const requiresNote =
      action === 'resolved' || action === 'reopen';

    if (requiresNote && !note.trim()) {
      setError('Please enter a note before continuing.');
      return;
    }

    setBusy(true);
    setError('');

    try {
      const base = `/complaints/resolution/${complaint._id}`;

      const { data } = officer
        ? await api.patch(`${base}/status`, {
            status: action,
            note: note.trim(),
          })
        : await api.patch(`${base}/confirm`, {
            action,
            note: note.trim(),
          });

      setNote('');
      onChange?.(data);
    } catch (err) {
      setError(apiErrorMessage(err, 'Status update failed'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section style={{ marginTop: '1.5rem' }}>
      <h3>
        {officer ? 'Update complaint status' : 'Confirm resolution'}
      </h3>

      <label className="field">
        <span>
          {officer ? 'Action / resolution note' : 'Feedback'}
        </span>

        <textarea
          value={note}
          onChange={e => setNote(e.target.value)}
          placeholder={
            officer
              ? 'Describe the action taken...'
              : 'Is the issue completely resolved?'
          }
          maxLength={500}
          rows={3}
          disabled={busy}
        />
      </label>

      <div className="row-actions" style={{ marginTop: '1rem' }}>
        {officer ? (
          <button
            type="button"
            className="btn btn-primary"
            disabled={busy}
            onClick={() => update(
              complaint.status === 'open'
                ? 'in_review'
                : 'resolved'
            )}
          >
            {busy
              ? <Loader2 size={16} className="spin" />
              : <CheckCircle2 size={16} />}

            {complaint.status === 'open'
              ? 'Start reviewing'
              : 'Mark as resolved'}
          </button>
        ) : (
          <>
            <button
              type="button"
              className="btn btn-primary"
              disabled={busy}
              onClick={() => update('close')}
            >
              <CheckCircle2 size={16} />
              Confirm & close
            </button>

            <button
              type="button"
              className="btn btn-outline"
              disabled={busy}
              onClick={() => update('reopen')}
            >
              <RotateCcw size={16} />
              Reopen complaint
            </button>
          </>
        )}
      </div>

      {error && (
        <p className="alert alert-error" role="alert">
          {error}
        </p>
      )}
    </section>
  );
}