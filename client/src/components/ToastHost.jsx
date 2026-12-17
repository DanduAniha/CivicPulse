import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';
import './ToastHost.css';

export default function ToastHost() {
  const [toasts, setToasts] = useState([]);
  const timers = useRef(new Map());
  const sequence = useRef(0);

  function dismiss(id) {
    clearTimeout(timers.current.get(id));
    timers.current.delete(id);

    setToasts(previous =>
      previous.filter(toast => toast.id !== id)
    );
  }

  useEffect(() => {
    function receiveToast(event) {
      const { message, type = 'success' } = event.detail || {};

      if (typeof message !== 'string' || !message.trim()) return;

      const id = ++sequence.current;

      setToasts(previous =>
        [...previous, { id, message, type }].slice(-3)
      );

      timers.current.set(
        id,
        setTimeout(() => dismiss(id), 4500)
      );
    }

    window.addEventListener('civicpulse:toast', receiveToast);

    return () => {
      window.removeEventListener('civicpulse:toast', receiveToast);

      timers.current.forEach(timer => clearTimeout(timer));
      timers.current.clear();
    };
  }, []);

  return createPortal(
    <div className="cp-toast-container">
      {toasts.map(toast => {
        const failed = toast.type === 'error';

        return (
          <div
            key={toast.id}
            className={`cp-toast ${failed ? 'cp-toast-error' : 'cp-toast-success'}`}
            role={failed ? 'alert' : 'status'}
          >
            <div className="cp-toast-icon">
              {failed
                ? <AlertCircle size={22} />
                : <CheckCircle2 size={22} />}
            </div>

            <div className="cp-toast-content">
              <strong>{failed ? 'Action failed' : 'Success'}</strong>
              <p>{toast.message}</p>
            </div>

            <button
              type="button"
              className="cp-toast-close"
              onClick={() => dismiss(toast.id)}
              aria-label="Dismiss notification"
            >
              <X size={17} />
            </button>
          </div>
        );
      })}
    </div>,
    document.body
  );
}
