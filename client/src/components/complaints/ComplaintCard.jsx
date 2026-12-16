import { MapPin, CalendarDays, ThumbsUp, Hash } from 'lucide-react';
import {
  categoryLabel, formatDate, addressText, photoUrl,
  STATUS_LABELS, STATUS_TONES,
} from './complaintMeta';

// Compact complaint summary card. `onClick` (optional) makes the whole card
// open the detail view; `compact` trims to essentials for lists.
export default function ComplaintCard({ complaint, onClick, compact = false }) {
  const locationLine = addressText(complaint.address) || 'Location not provided';

  return (
    <article
      className={`card complaint-card${onClick ? ' clickable' : ''}`}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick(); } } : undefined}
    >
      <div className="complaint-card-top">
        <span className="badge badge-dept">{categoryLabel(complaint.category)}</span>
        <span className={`badge ${STATUS_TONES[complaint.status] || 'badge-dept'}`}>
          <span className="dot" /> {STATUS_LABELS[complaint.status] || complaint.status}
        </span>
      </div>

      <h3 className="complaint-title">{complaint.title}</h3>
      {!compact && <p className="muted complaint-desc">{complaint.description}</p>}

      <div className="complaint-meta">
        <span><MapPin size={14} /> {locationLine}</span>
        <span><CalendarDays size={14} /> {formatDate(complaint.createdAt)}</span>
        <span><Hash size={14} /> {complaint.referenceId}</span>
        <span><ThumbsUp size={14} /> {complaint.voteCount || 0} support</span>
      </div>

      <div className="complaint-card-foot">
        <span className="priority-chip" title="Higher means more urgent">
          Priority <strong>{complaint.priorityScore ?? 0}</strong>
        </span>
        {complaint.photos?.length > 0 && (
          <span className="cell-sub">{complaint.photos.length} photo{complaint.photos.length === 1 ? '' : 's'}</span>
        )}
      </div>

      {!compact && complaint.photos?.length > 0 && (
        <div className="complaint-photos">
          {complaint.photos.slice(0, 3).map((p) => (
            <img key={p} src={photoUrl(p)} alt="Complaint" loading="lazy" />
          ))}
        </div>
      )}
    </article>
  );
}
