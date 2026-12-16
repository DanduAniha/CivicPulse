import { Link } from 'react-router-dom';
import {
  Megaphone, MapPin, Camera, ThumbsUp, Gauge, Building2, ClipboardCheck,
  ArrowRight, Trash2, Droplets, Lightbulb, Waves,
} from 'lucide-react';
import { useAuth, roleHome } from '../context/AuthContext';

const STEPS = [
  { icon: Camera, title: 'Report with a photo', text: 'Snap the issue and pin its location — pothole, leak, broken streetlight.' },
  { icon: MapPin, title: 'Smart duplicate check', text: 'Nearby reports of the same problem are suggested, so support goes where it counts.' },
  { icon: ThumbsUp, title: 'Community voting', text: 'Back issues that matter to you. The most-supported problems rise in priority.' },
  { icon: ClipboardCheck, title: 'Track to resolution', text: 'Follow your report from open to in-review to resolved, with a full history.' },
];

const CATEGORIES = [
  { icon: Building2, label: 'Roads' },
  { icon: Trash2, label: 'Garbage & sanitation' },
  { icon: Droplets, label: 'Water leakage' },
  { icon: Lightbulb, label: 'Streetlights' },
  { icon: Waves, label: 'Drainage' },
  { icon: Gauge, label: 'Other civic issues' },
];

export default function Landing() {
  const { user } = useAuth();

  return (
    <main className="landing">
      <section className="hero">
        <p className="hero-eyebrow"><Megaphone size={15} /> Civic issue reporting &amp; resolution</p>
        <h1>See a problem in your city?<br />Report it. Track it. Get it fixed.</h1>
        <p className="hero-sub">
          CivicPulse connects citizens, department officers, and administrators — with photo
          reports, location-aware duplicate detection, community voting, and priority scoring.
        </p>
        <div className="hero-actions">
          {user ? (
            <Link className="btn btn-primary btn-lg" to={roleHome(user.role)}>
              Go to your dashboard <ArrowRight size={18} />
            </Link>
          ) : (
            <>
              <Link className="btn btn-primary btn-lg" to="/register">
                Report an issue <ArrowRight size={18} />
              </Link>
              <Link className="btn btn-outline btn-lg" to="/login">Sign in</Link>
            </>
          )}
        </div>
      </section>

      <section className="section">
        <h2>How it works</h2>
        <p className="section-sub">Four steps from street-level problem to resolved issue.</p>
        <div className="grid-cards">
          {STEPS.map(({ icon: Icon, title, text }) => (
            <article className="card feature-card" key={title}>
              <div className="feature-icon"><Icon size={21} /></div>
              <h3>{title}</h3>
              <p className="muted">{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section">
        <h2>What you can report</h2>
        <p className="section-sub">
          Reports are routed to the right department and prioritised by severity, votes, and age —
          so the most urgent issues get attention first.
        </p>
        <div className="chip-row">
          {CATEGORIES.map(({ icon: Icon, label }) => (
            <span className="chip" key={label}><Icon size={16} /> {label}</span>
          ))}
        </div>
      </section>
    </main>
  );
}
