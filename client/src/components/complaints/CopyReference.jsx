import { useEffect, useState } from 'react';
import { Copy, Check } from 'lucide-react';

export default function CopyReference({ referenceId }) {
  const [status, setStatus] = useState('idle');

  useEffect(() => {
    if (status === 'idle') return;

    const timer = setTimeout(() => {
      setStatus('idle');
    }, 2000);

    return () => clearTimeout(timer);
  }, [status]);

  if (!referenceId) return null;

  async function copyReference(e) {
    e.stopPropagation();

    try {
      await navigator.clipboard.writeText(referenceId);
      setStatus('copied');
    } catch {
      setStatus('error');
    }
  }

  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: '6px',
      flexWrap: 'wrap',
    }}>
      <strong>{referenceId}</strong>

      <button
        type="button"
        onClick={copyReference}
        aria-label={`Copy reference ${referenceId}`}
        title="Copy reference ID"
        className="btn btn-ghost btn-sm"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          padding: '3px 6px',
          color: status === 'copied' ? '#15803d' : '#64748b',
        }}
      >
        {status === 'copied'
          ? <Check size={14} />
          : <Copy size={14} />}
      </button>

      <span
        aria-live="polite"
        style={{
          fontSize: '11px',
          color: status === 'error' ? '#dc2626' : '#15803d',
        }}
      >
        {status === 'copied' && 'Copied!'}
        {status === 'error' && 'Copy failed. Select the ID manually.'}
      </span>
    </span>
  );
}