import { ShieldCheck, Users, BarChart3 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

// Phase A shell — officer management UI + analytics arrive in later phases.
export default function AdminDashboard() {
  const { user } = useAuth();
  return (
    <main className="dashboard">
      <h1>Admin dashboard</h1>
      <p className="muted">Signed in as {user?.name}. Department-officer management and analytics arrive in the next phases.</p>
      <div className="grid-cards">
        <article className="card feature-card">
          <div className="feature-icon"><Users size={22} /></div>
          <h3>Department officers</h3>
          <p className="muted">Create, list, activate, and deactivate officers per department.</p>
        </article>
        <article className="card feature-card">
          <div className="feature-icon"><BarChart3 size={22} /></div>
          <h3>Analytics</h3>
          <p className="muted">Volume by status and department, priority distribution, resolution times.</p>
        </article>
        <article className="card feature-card">
          <div className="feature-icon"><ShieldCheck size={22} /></div>
          <h3>Assignments</h3>
          <p className="muted">Confirm department assignments suggested from each complaint’s category.</p>
        </article>
      </div>
    </main>
  );
}
