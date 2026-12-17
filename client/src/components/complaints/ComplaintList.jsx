import { useCallback, useEffect, useState } from 'react';
import { Search, RefreshCw, ChevronLeft, ChevronRight, AlertCircle, Loader2, Inbox } from 'lucide-react';
import ComplaintCard from './ComplaintCard';
import EmptyState from '../dashboard/EmptyState';
import { CATEGORIES, STATUSES, STATUS_LABELS } from './complaintMeta';
import { apiErrorMessage } from '../../services/api';

// Reusable complaint list: search + category/status filters + pagination.
// `fetchPage(params)` returns the API payload { complaints, page, totalPages, total }.
// `onSelect(complaint)` opens detail; `emptyTitle/emptyMessage` customize the empty state.
export default function ComplaintList({
  fetchPage,
  onSelect,
  emptyTitle = 'No complaints found',
  emptyMessage = 'Try different filters, or check back later.',
  showStatusFilter = true,
  refreshKey = 0,
}) {
  const [items, setItems] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [status, setStatus] = useState('all');

  const load = useCallback(async (targetPage = page) => {
    setError('');
    try {
      const params = { page: targetPage, limit: 12 };
      if (category !== 'all') params.category = category;
      if (status !== 'all') params.status = status;
      if (search.trim()) params.search = search.trim();
      const data = await fetchPage(params);
      setItems(data.complaints || []);
      setPage(data.page || targetPage);
      setTotalPages(data.totalPages || 1);
      setTotal(data.total || 0);
    } catch (err) {
      setItems([]);
      setError(apiErrorMessage(err, 'Could not load complaints.'));
    }
  }, [fetchPage, page, category, status, search]);

  useEffect(() => {
    setItems(null);
    load(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, status, refreshKey]);

  useEffect(() => {
    const refresh = () => load(page);

    window.addEventListener('civicpulse:complaint-updated', refresh);

    return () => {
      window.removeEventListener('civicpulse:complaint-updated', refresh);
    };
  }, [load, page]);

  const applySearch = () => {
    setItems(null);
    load(1);
  };

  return (
    <div>
      <div className="filter-bar">
        <div className="search-field">
          <Search size={16} className="input-icon" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') applySearch(); }}
            placeholder="Search title, description or locality…"
            aria-label="Search complaints"
          />
        </div>
        <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Filter by category">
          <option value="all">All categories</option>
          {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
        </select>
        {showStatusFilter && (
          <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
            <option value="all">All statuses</option>
            {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
          </select>
        )}
        <button type="button" className="btn btn-outline btn-sm" onClick={applySearch}>
          <Search size={14} /> Search
        </button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setItems(null); load(page); }}>
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {error && (
        <div className="alert alert-error" role="alert" style={{ marginTop: 0, marginBottom: '1rem' }}>
          <AlertCircle size={16} /> <span>{error}</span>
        </div>
      )}

      {items === null ? (
        <div className="page-loading"><Loader2 size={26} className="spin" /></div>
      ) : items.length === 0 ? (
        <EmptyState icon={Inbox} title={emptyTitle} message={emptyMessage} />
      ) : (
        <>
          <p className="muted small" style={{ marginBottom: '0.9rem' }}>
            {total} complaint{total === 1 ? '' : 's'} · page {page} of {totalPages}
          </p>
          <div className="complaint-grid">
            {items.map((c) => (
              <ComplaintCard key={c._id} complaint={c} onClick={() => onSelect?.(c)} />
            ))}
          </div>
          {totalPages > 1 && (
            <div className="pagination">
              <button type="button" className="btn btn-outline btn-sm" disabled={page <= 1}
                onClick={() => { setItems(null); load(page - 1); }}>
                <ChevronLeft size={15} /> Previous
              </button>
              <span className="muted small">Page {page} of {totalPages}</span>
              <button type="button" className="btn btn-outline btn-sm" disabled={page >= totalPages}
                onClick={() => { setItems(null); load(page + 1); }}>
                Next <ChevronRight size={15} />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
