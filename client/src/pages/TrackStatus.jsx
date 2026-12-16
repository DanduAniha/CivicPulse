import CopyReference from '../components/complaints/CopyReference';
import { useCallback, useEffect, useState } from 'react';
import { Search, Loader2, AlertCircle, SearchCheck, LayoutDashboard, Camera, ClipboardList, Users } from 'lucide-react';
import DashboardLayout from '../components/dashboard/DashboardLayout';
import EmptyState from '../components/dashboard/EmptyState';
import ComplaintDetail from '../components/complaints/ComplaintDetail';
import { STATUS_LABELS, STATUS_TONES, categoryLabel, formatDate } from '../components/complaints/complaintMeta';
import api, { apiErrorMessage } from '../services/api';

const NAV_ITEMS = [
  { key: 'citizen-overview', to: '/citizen', label: 'Overview', icon: LayoutDashboard },
  { key: 'citizen-report', to: '/citizen/report', label: 'Report Issue', icon: Camera },
  { key: 'citizen-my', to: '/citizen/my-complaints', label: 'My Complaints', icon: ClipboardList },
  { key: 'citizen-community', to: '/citizen/community', label: 'Community Issues', icon: Users },
  { key: 'citizen-track', to: '/citizen/track', label: 'Track Status', icon: SearchCheck },
];

const STAGE_ORDER = ['open', 'in_review', 'resolved'];
const STAGE_LABELS = { open: 'Open', in_review: 'In Review', resolved: 'Resolved' };

export default function TrackStatus() {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searched, setSearched] = useState(false);
  const [results, setResults] = useState([]);
  const [selected, setSelected] = useState(null);

  const searchMine = useCallback(async (term) => {
    setLoading(true);
    setError('');
    setSearched(true);
    try {
      const params = { page: 1, limit: 10 };
      if (term.trim()) params.search = term.trim();
      const { data } = await api.get('/complaints/mine', { params });
      setResults(data.complaints || []);
    } catch (err) {
      setResults([]);
      setError(apiErrorMessage(err, 'Could not load your complaints.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    searchMine('');
  }, [searchMine]);

  useEffect(() => {
    const handleUpdate = (event) => {
      const data = event.detail;

      if (!data?.complaintId) {
        searchMine(query);
        return;
      }

      const updateComplaint = complaint =>
        complaint?._id === data.complaintId
          ? {
              ...complaint,
              status: data.status,
              statusHistory: data.statusHistory,
            }
          : complaint;

      setResults(previous => previous.map(updateComplaint));
      setSelected(updateComplaint);
    };

    window.addEventListener('civicpulse:complaint-updated', handleUpdate);

    return () => {
      window.removeEventListener('civicpulse:complaint-updated', handleUpdate);
    };
  }, [query, searchMine]);

  return (
    <DashboardLayout
      items={NAV_ITEMS}
      title="Track status"
      subtitle="Follow your complaints through open → in review → resolved."
    >
      <div className="filter-bar" style={{ marginBottom: '1.1rem' }}>
        <div className="search-field">
          <Search size={16} className="input-icon" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') searchMine(query); }}
            placeholder="Search your complaints by title or reference (CP-XXXXXX)…"
            aria-label="Search your complaints"
          />
        </div>
        <button type="button" className="btn btn-outline btn-sm" onClick={() => searchMine(query)}>
          <Search size={14} /> Search
        </button>
      </div>

      {error && (
        <div className="alert alert-error" role="alert" style={{ marginTop: 0, marginBottom: '1rem' }}>
          <AlertCircle size={16} /> <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="page-loading"><Loader2 size={26} className="spin" /></div>
      ) : !searched || results.length === 0 ? (
        <EmptyState
          icon={SearchCheck}
          title={searched ? 'No matching complaints' : 'Nothing to track yet'}
          message={searched
            ? 'No complaint of yours matches that search. Try a different term.'
            : 'Report an issue and its journey will appear here step by step.'}
          pending={!searched}
        />
      ) : (
        <div className="track-list">
          {results.map((c) => {
            const stageIdx = STAGE_ORDER.indexOf(c.status === 'closed' ? 'resolved' : c.status);

            const reopened =
              c.status === 'in_review' &&
              c.statusHistory?.some(h => h.status === 'resolved');

            const displayStatus = reopened
              ? 'Reopened'
              : STATUS_LABELS[c.status] || c.status;

            const displayTone = reopened
              ? 'badge-warn'
              : STATUS_TONES[c.status] || 'badge-dept';
            return (
              <article key={c._id} className="card track-card">
                <div className="track-head">
                  <div>
                    <div className="cell-main">{c.title}</div>
                    <div className="cell-sub">
                      {categoryLabel(c.category)} · <CopyReference referenceId={c.referenceId} /> · {formatDate(c.createdAt)}
                    </div>
                  </div>
                  <div className="row-actions">
                    <span className={`badge ${displayTone}`}>
                      <span className="dot" /> {displayStatus}
                    </span>
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => setSelected(c)}>
                      Details &amp; history
                    </button>
                  </div>
                </div>
                <ol className="stage-track" aria-label={`Status: ${displayStatus}`}>
                  {STAGE_ORDER.map((stage, i) => (
                    <li key={stage} className={`stage${i <= stageIdx ? ' done' : ''}${i === stageIdx ? ' current' : ''}`}>
                      <span className="stage-dot" />
                      <span>{reopened && stage === 'in_review' ? 'Reopened' : STAGE_LABELS[stage]}</span>
                    </li>
                  ))}
                </ol>
              </article>
            );
          })}
        </div>
      )}

      {selected && <ComplaintDetail complaint={selected} onClose={() => setSelected(null)} />}
    </DashboardLayout>
  );
}
