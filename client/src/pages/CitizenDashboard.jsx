import { ClipboardList, Camera, ThumbsUp } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

// Phase A shell — real complaint lists/reporting arrive in later phases.
export default function CitizenDashboard() {
  const { user } = useAuth();
  return (
    <main className="dashboard">
      <h1>Welcome, {user?.name?.split(' ')[0]}</h1>
      <p className="muted">Your citizen dashboard. Issue reporting arrives in the next phase.</p>
      <div className="grid-cards">
        <article className="card feature-card">
          <div className="feature-icon"><Camera size={22} /></div>
          <h3>Report an issue</h3>
          <p className="muted">Photo + location reports with duplicate suggestions — coming next.</p>
        </article>
        <article className="card feature-card">
          <div className="feature-icon"><ClipboardList size={22} /></div>
          <h3>My reports</h3>
          <p className="muted">Track status from open to resolved, with full history.</p>
        </article>
        <article className="card feature-card">
          <div className="feature-icon"><ThumbsUp size={22} /></div>
          <h3>Community priorities</h3>
          <p className="muted">Vote to lift the issues that matter most in your area.</p>
        </article>
      </div>
    </main>
  );
}
