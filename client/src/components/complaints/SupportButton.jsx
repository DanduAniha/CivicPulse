import { useEffect, useState } from 'react';
import { ThumbsUp, Loader2 } from 'lucide-react';
import api, { apiErrorMessage } from '../../services/api';

export default function SupportButton({ complaintId, onChange }) {
  const [support, setSupport] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    setSupport(null);
    setError('');

    api.get(`/complaints/${complaintId}/support`)
      .then(({ data }) => {
        if (!cancelled) setSupport(data);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(apiErrorMessage(err, 'Unable to load voting status'));
        }
      });

    return () => {
      cancelled = true;
    };
  }, [complaintId]);

  async function handleSupport() {
    if (!support || busy || !support.canSupport) return;

    setBusy(true);
    setError('');

    try {
      const url = `/complaints/${complaintId}/support`;

      const { data } = support.supported
        ? await api.delete(url)
        : await api.put(url);

      setSupport(data);
      onChange?.(data);
    } catch (err) {
      setError(apiErrorMessage(err, 'Unable to update support'));

      if (err.response?.status === 409) {
        setSupport(prev => ({ ...prev, canSupport: false }));
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div style={{ marginTop: '1.25rem' }}>
      <button
        type="button"
        className={`btn ${support?.supported ? 'btn-outline' : 'btn-primary'}`}
        disabled={!support || busy || !support.canSupport}
        onClick={handleSupport}
        aria-pressed={Boolean(support?.supported)}
      >
        {busy || (!support && !error)
          ? <Loader2 size={16} className="spin" />
          : <ThumbsUp size={16} />}

        {support && !support.canSupport
          ? 'Voting closed'
          : support?.supported
            ? 'Withdraw support'
            : 'Support this issue'}
      </button>

      {error && (
        <p className="alert alert-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}