import { Building2, ClipboardList, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

// Phase A shell — department queue arrives in later phases.
export default function OfficerDashboard() {
  const { user } = useAuth();
  return (
    <main className="dashboard">
      <h1>{user?.department ? `${user.department} department` : 'Department officer'}</h1>
      <p className="muted">
        Welcome, {user?.name}. You’ll see complaints assigned to your department here.
      </p>
      <div className="grid-cards">
        <article className="card feature-card">
          <div className="feature-icon"><ClipboardList size={22} /></div>
          <h3>Department queue</h3>
          <p className="muted">Complaints assigned to your department, highest priority first.</p>
        </article>
        <article className="card feature-card">
          <div className="feature-icon"><CheckCircle2 size={22} /></div>
          <h3>Status updates</h3>
          <p className="muted">Move issues through in-review to resolved, with history.</p>
        </article>
        <article className="card feature-card">
          <div className="feature-icon"><Building2 size={22} /></div>
          <h3>Your scope</h3>
          <p className="muted">Officers only access and update their own department’s complaints.</p>
        </article>
      </div>
    </main>
  );
}
