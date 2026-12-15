import { Construction } from 'lucide-react';

// Honest placeholder banner: features needing complaint APIs are marked
// pending instead of showing fabricated data.
export default function PendingNotice({ children }) {
  return (
    <div className="alert alert-info pending-notice" role="status">
      <Construction size={16} />
      <span>{children}</span>
    </div>
  );
}
