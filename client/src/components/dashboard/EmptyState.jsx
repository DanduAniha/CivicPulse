// Meaningful empty state for lists that have no data yet. Phase C will
// reuse this for real empty complaint lists; `pending` marks features whose
// backend APIs do not exist yet.
export default function EmptyState({ icon: Icon, title, message, pending = false }) {
  return (
    <div className="card empty-state">
      {Icon && (
        <div className="feature-icon">
          <Icon size={22} />
        </div>
      )}
      <h3>{title}</h3>
      <p className="muted">{message}</p>
      {pending && (
        <span className="badge badge-pending">Pending Phase C integration</span>
      )}
    </div>
  );
}
