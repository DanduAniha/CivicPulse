import { useEffect, useState } from 'react';

import {
  CheckCircle2, Loader2, RotateCcw,
  Camera, X,
} from 'lucide-react';

import api, { apiErrorMessage } from '../../services/api';

export default function ResolutionActions({
  complaint,
  user,
  onChange,
}) {
  const [note, setNote] = useState('');
  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const images = files.map(file => ({
      name: file.name,
      url: URL.createObjectURL(file),
    }));

    setPreviews(images);

    return () => {
      images.forEach(image =>
        URL.revokeObjectURL(image.url)
      );
    };
  }, [files]);

  const officer = user?.role === 'departmentOfficer';
  const citizen = user?.role === 'citizen';

  const officerAllowed =
    officer &&
    user.department === complaint.assignedDepartment &&
    ['open', 'in_review'].includes(complaint.status);

  const citizenAllowed =
    citizen && complaint.status === 'resolved';

  const needsProof =
    officerAllowed && complaint.status === 'in_review';

  if (!officerAllowed && !citizenAllowed) return null;

  function selectPhotos(e) {
    const selected = Array.from(e.target.files || []);

    setError('');
    e.target.value = '';

    if (selected.length > 3) {
      setFiles([]);
      setError('You can upload at most 3 proof photos.');
      return;
    }

    const allowed = [
      'image/jpeg',
      'image/png',
      'image/webp',
    ];

    if (selected.some(file => !allowed.includes(file.type))) {
      setFiles([]);
      setError('Only JPEG, PNG and WebP images are allowed.');
      return;
    }

    if (selected.some(file => file.size > 5 * 1024 * 1024)) {
      setFiles([]);
      setError('Each photo must be 5 MB or smaller.');
      return;
    }

    setFiles(selected);
  }

  async function update(action) {
    const requiresNote =
      action === 'resolved' || action === 'reopen';

    if (requiresNote && !note.trim()) {
      setError('Please enter a note before continuing.');
      return;
    }

    if (action === 'resolved' && files.length === 0) {
      setError('Upload at least one resolution proof photo.');
      return;
    }

    setBusy(true);
    setError('');

    try {
      const base = `/complaints/resolution/${complaint._id}`;

      let response;

      if (officer && action === 'resolved') {
        const formData = new FormData();

        formData.append('status', action);
        formData.append('note', note.trim());

        files.forEach(file => {
          formData.append('photos', file);
        });

        response = await api.patch(
          `${base}/status`,
          formData,
          {
            headers: {
              'Content-Type': 'multipart/form-data',
            },
          }
        );
      } else if (officer) {
        response = await api.patch(`${base}/status`, {
          status: action,
          note: note.trim(),
        });
      } else {
        response = await api.patch(`${base}/confirm`, {
          action,
          note: note.trim(),
        });
      }

      setNote('');
      setFiles([]);
      onChange?.(response.data);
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

      {needsProof && (
        <div style={{
          border: '1px dashed #94a3b8',
          background: '#f8fafc',
          padding: '16px',
          borderRadius: '10px',
          marginTop: '14px',
        }}>
          <label className="field">
            <span>
              <Camera size={16} /> Resolution proof photos
            </span>

            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              disabled={busy}
              onChange={selectPhotos}
            />
          </label>

          <p className="muted small">
            Upload 1–3 photos of the repaired issue.
            Maximum 5 MB per photo.
          </p>

          <div style={{
            display: 'flex',
            gap: '10px',
            flexWrap: 'wrap',
            marginTop: '10px',
          }}>
            {previews.map((image, index) => (
              <div
                key={image.url}
                style={{ position: 'relative' }}
              >
                <img
                  src={image.url}
                  alt={`Resolution photo ${index + 1}`}
                  style={{
                    width: '100px',
                    height: '80px',
                    objectFit: 'cover',
                    borderRadius: '8px',
                  }}
                />

                <button
                  type="button"
                  disabled={busy}
                  aria-label={`Remove photo ${index + 1}`}
                  onClick={() => {
                    setFiles(previous =>
                      previous.filter((_, i) => i !== index)
                    );
                  }}
                  style={{
                    position: 'absolute',
                    top: '4px',
                    right: '4px',
                    border: 'none',
                    borderRadius: '50%',
                    background: 'white',
                    cursor: 'pointer',
                    display: 'flex',
                    padding: '4px',
                  }}
                >
                  <X size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="row-actions" style={{ marginTop: '15px' }}>
        {officer ? (
          <button
            type="button"
            className="btn btn-primary"
            disabled={
              busy ||
              (needsProof && (!files.length || !note.trim()))
            }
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