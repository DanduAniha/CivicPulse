// Reusable statistic tile. `pending` renders an em dash instead of a
// fabricated number — used until the complaint APIs land (Phase C).
// `tone` picks an icon tint: teal (default) | amber | slate | red | green.
export default function StatCard({ icon: Icon, label, value, hint, pending = false, tone = 'teal' }) {
  return (
    <div className="card stat-card">
      <div className={`stat-icon${tone !== 'teal' ? ` icon-${tone}` : ''}`}>
        <Icon size={21} />
      </div>
      <div className="stat-body">
        <span className="stat-value">{pending ? '—' : value}</span>
        <span className="stat-label">{label}</span>
        {hint && <span className="stat-hint">{hint}</span>}
      </div>
    </div>
  );
}
