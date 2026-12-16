import { useEffect, useState } from 'react';
import { Star, Loader2, CheckCircle2 } from 'lucide-react';
import api, { apiErrorMessage } from '../../services/api';

const LABELS = [
  '',
  'Very dissatisfied',
  'Dissatisfied',
  'Average',
  'Satisfied',
  'Very satisfied',
];

export default function ComplaintFeedback({ complaint, readOnly = false }) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const endpoint =
    `/complaints/resolution/${complaint._id}/feedback`;

  useEffect(() => {
    let cancelled = false;

    api.get(endpoint)
      .then(({ data }) => {
        if (!cancelled) setFeedback(data.feedback);
      })
      .catch(err => {
        if (!cancelled) {
          setError(apiErrorMessage(err, 'Could not load feedback'));
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [endpoint]);

  async function submitFeedback() {
    if (!rating || busy) return;

    setBusy(true);
    setError('');

    try {
      const { data } = await api.patch(endpoint, {
        rating,
        comment: comment.trim(),
      });

      setFeedback(data.feedback);
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not submit feedback'));
    } finally {
      setBusy(false);
    }
  }

  if (readOnly && !loading && !feedback) {
    return (
      <section className="card" style={{
        padding: 16,
        marginTop: 16,
      }}>
        <h3>Citizen feedback</h3>
        <p className="muted">
          {error || 'No feedback submitted yet.'}
        </p>
      </section>
    );
  }

  if (loading) {
    return <Loader2 size={20} className="spin" />;
  }

  return (
    <section style={{
      marginTop: '1.5rem',
      padding: '20px',
      border: '1px solid #dce5e2',
      borderRadius: '14px',
      background: '#f8fafc',
    }}>
      <h3 style={{ marginBottom: 8 }}>
        {feedback
          ? (readOnly ? 'Citizen feedback' : 'Your feedback')
          : 'Rate your complaint resolution'}
      </h3>

      {!feedback && (
        <p className="muted">
          How satisfied are you with the resolution?
        </p>
      )}

      <div style={{
        display: 'flex',
        justifyContent: 'center',
        gap: 10,
        margin: '18px 0',
      }}>
        {[1, 2, 3, 4, 5].map(value => (
          <button
            key={value}
            type="button"
            aria-label={`Rate ${value} out of 5`}
            aria-pressed={(feedback?.rating || rating) === value}
            disabled={busy || readOnly || Boolean(feedback)}
            onClick={() => setRating(value)}
            style={{
              border: 'none',
              background: 'transparent',
              padding: 4,
              cursor: feedback ? 'default' : 'pointer',
            }}
          >
            <Star
              size={32}
              color={
                value <= (feedback?.rating || rating)
                  ? '#eab308'
                  : '#94a3b8'
              }
              fill={
                value <= (feedback?.rating || rating)
                  ? '#facc15'
                  : 'none'
              }
            />
          </button>
        ))}
      </div>

      <p style={{
        textAlign: 'center',
        fontWeight: 600,
        marginBottom: 16,
      }}>
        {LABELS[feedback?.rating || rating] || 'Select your rating'}
      </p>

      {feedback ? (
        <>
          {feedback.comment && (
            <p style={{ overflowWrap: 'anywhere' }}>
              {feedback.comment}
            </p>
          )}

          <p style={{
            color: '#0f766e',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            fontWeight: 600,
            marginTop: 12,
          }}>
            <CheckCircle2 size={18} />
            Feedback submitted successfully
          </p>
        </>
      ) : (
        <>
          <label className="field">
            <span>Share your experience (optional)</span>

            <textarea
              rows={3}
              maxLength={500}
              value={comment}
              disabled={busy}
              onChange={e => setComment(e.target.value)}
              placeholder="Tell us about the service..."
            />
          </label>

          <p className="muted small" style={{
            textAlign: 'right',
          }}>
            {comment.length}/500
          </p>

          <button
            type="button"
            className="btn btn-primary btn-block"
            disabled={!rating || busy}
            onClick={submitFeedback}
          >
            {busy && <Loader2 size={16} className="spin" />}
            Submit feedback
          </button>
        </>
      )}

      {error && (
        <p className="alert alert-error" role="alert">
          {error}
        </p>
      )}
    </section>
  );
}