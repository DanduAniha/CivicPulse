import { Camera, CheckCircle2 } from 'lucide-react';
import { photoUrl, formatDate } from './complaintMeta';

function PhotoGallery({ photos, label }) {
  return (
    <div className="complaint-photos large">
      {photos.map((photo, index) => (
        <a
          key={`${photo}-${index}`}
          href={photoUrl(photo)}
          target="_blank"
          rel="noopener noreferrer"
        >
          <img
            src={photoUrl(photo)}
            alt={`${label} ${index + 1}`}
            loading="lazy"
          />
        </a>
      ))}
    </div>
  );
}

export default function ResolutionEvidence({ complaint }) {
  const original = complaint.photos || [];

  const attempts = (complaint.statusHistory || [])
    .filter(history =>
      history.status === 'resolved' &&
      history.resolutionPhotos?.length > 0
    );

  if (!original.length && !attempts.length) {
    return null;
  }

  return (
    <section style={{ marginTop: '1.25rem' }}>
      <h3>Complaint photos</h3>

      <div style={{
        background: '#f8fafc',
        border: '1px solid #e2e8f0',
        borderRadius: '10px',
        padding: '14px',
        marginTop: '10px',
      }}>
        <h3 style={{
          display: 'flex',
          alignItems: 'center',
          gap: '7px',
          fontSize: '14px',
          marginBottom: '10px',
        }}>
          <Camera size={17} />
          Before — Reported issue
        </h3>

        {original.length ? (
          <PhotoGallery
            photos={original}
            label="Reported issue photo"
          />
        ) : (
          <p className="muted small">
            No original photos uploaded.
          </p>
        )}
      </div>

      {[...attempts].reverse().map((attempt, index) => (
        <div
          key={`${attempt.changedAt}-${index}`}
          style={{
            background: '#f0fdf4',
            border: '1px solid #bbf7d0',
            borderRadius: '10px',
            padding: '14px',
            marginTop: '12px',
          }}
        >
          <h3 style={{
            display: 'flex',
            alignItems: 'center',
            gap: '7px',
            color: '#15803d',
            fontSize: '14px',
            marginBottom: '8px',
          }}>
            <CheckCircle2 size={17} />
            After — Resolution attempt {attempts.length - index}
          </h3>

          <p className="muted small">
            {formatDate(attempt.changedAt)}
            {attempt.note && ` — ${attempt.note}`}
          </p>

          {index === 0 && complaint.status === 'in_review' && (
            <p className="badge badge-warn">
              Previous resolution — complaint reopened
            </p>
          )}

          <PhotoGallery
            photos={attempt.resolutionPhotos}
            label="Resolution proof photo"
          />
        </div>
      ))}
    </section>
  );
}