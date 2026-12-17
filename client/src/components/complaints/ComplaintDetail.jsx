import ComplaintFeedback from './ComplaintFeedback';
import ResolutionEvidence from './ResolutionEvidence';
import CopyReference from './CopyReference';
import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import ResolutionActions from './ResolutionActions';
import { MapPin, CalendarDays, ThumbsUp, Hash, Building2, User } from 'lucide-react';
import Modal from '../dashboard/Modal';
import DepartmentAssignment from './DepartmentAssignment';
import SupportButton from './SupportButton';
import {
  categoryLabel, formatDate, addressText, photoUrl,
  STATUS_LABELS, STATUS_TONES,
} from './complaintMeta';

// Read-only detail modal. `supportAction` (Phase D voting) is NOT rendered
// as a working button here — Phase C only prepares the integration point.
export default function ComplaintDetail({ complaint: sourceComplaint, onClose, showReporter = false, onSupportChange, onAssignmentChange }) {
  const { user } = useAuth();
  const [resolutionUpdate, setResolutionUpdate] = useState(null);

  const complaint =
    resolutionUpdate && sourceComplaint &&
    resolutionUpdate.complaintId === sourceComplaint._id
      ? {
          ...sourceComplaint,
          status: resolutionUpdate.status,
          statusHistory: resolutionUpdate.statusHistory,
        }
      : sourceComplaint;

  if (!complaint) return null;

  // Raw GPS coordinates are kept internal (duplicate matching only) and are
  // never shown in the citizen UI.
  const locationLine = addressText(complaint.address) || 'Not provided';

  return (
    <Modal open onClose={onClose} title={complaint.title} subtitle={`${categoryLabel(complaint.category)} · ${complaint.referenceId}`}>
      <div className="detail-badges">
        <span className={`badge ${STATUS_TONES[complaint.status] || 'badge-dept'}`}>
          <span className="dot" /> {STATUS_LABELS[complaint.status] || complaint.status}
        </span>
        <span className="badge badge-dept">
          Priority <strong style={{ marginLeft: 4 }}>{complaint.priorityScore ?? 0}</strong>
        </span>
        <span className="badge badge-dept"><ThumbsUp size={12} /> {complaint.voteCount || 0} support</span>
        {complaint.suggestedDepartment && (
          <span className="badge badge-dept">
            <Building2 size={12} style={{ marginRight: 4 }} />
            Suggested: {complaint.suggestedDepartment.replace('_', ' ')}
          </span>
        )}
      </div>

      <p style={{ marginTop: '1rem' }}>{complaint.description}</p>

      <dl className="detail-list">
        <div><dt><MapPin size={14} /> Location</dt><dd>{locationLine}</dd></div>
        <div><dt><CalendarDays size={14} /> Submitted</dt><dd>{formatDate(complaint.createdAt)}</dd></div>
        <div><dt><Hash size={14} /> Reference</dt><dd><CopyReference referenceId={complaint.referenceId} /></dd></div>
        {showReporter && complaint.reporterName && (
          <div><dt><User size={14} /> Reported by</dt><dd>{complaint.reporterName}</dd></div>
        )}
      </dl>

      <ResolutionEvidence complaint={complaint} />

      {complaint.statusHistory?.length > 0 && (
        <div style={{ marginTop: '1.25rem' }}>
          <h3 style={{ marginBottom: '0.6rem' }}>Status history</h3>
          <ol className="history-list">
            {complaint.statusHistory.map((h, i) => (
              <li key={`${h.changedAt}-${i}`}>
                <span className={`badge ${STATUS_TONES[h.status] || 'badge-dept'}`}>{STATUS_LABELS[h.status] || h.status}</span>
                <span className="cell-sub">{formatDate(h.changedAt)}{h.note ? ` — ${h.note}` : ''}</span>
              </li>
            ))}
          </ol>
        </div>
      )}

      {onAssignmentChange && (
        <DepartmentAssignment
          key={complaint._id}
          complaint={complaint}
          onChange={onAssignmentChange}
        />
      )}

      {onSupportChange && (
        <SupportButton
          key={complaint._id}
          complaintId={complaint._id}
          onChange={onSupportChange}
        />
      )}
      {!onSupportChange && (
        <ResolutionActions
          key={complaint._id}
          complaint={complaint}
          user={user}
          onChange={(data) => {
            setResolutionUpdate(data);
            window.dispatchEvent(
              new CustomEvent('civicpulse:complaint-updated', { detail: data })
            );
          }}
        />
      )}
      {!onSupportChange &&
        user?.role === 'citizen' &&
        complaint.status === 'closed' && (
          <ComplaintFeedback
            key={complaint._id}
            complaint={complaint}
          />
        )}
      {user?.role === 'departmentOfficer' &&
        user.department === complaint.assignedDepartment &&
        complaint.status === 'closed' && (
          <ComplaintFeedback
            key={complaint._id}
            complaint={complaint}
            readOnly
          />
        )}
    </Modal>
  );
}
