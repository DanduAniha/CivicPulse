import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import './CivicAuthLayout.css';

export default function CivicAuthLayout({ children }) {
  return (
    <div className="civic-auth-layout">
      <section className="civic-auth-visual">
        <img
          src="/auth-city.webp"
          alt="Civic community and city streets"
        />

        <div className="civic-auth-visual-content">
          <h2>Better streets start with you.</h2>
          <p>
            Report civic issues and track improvements
            in your community.
          </p>
        </div>
      </section>

      <section className="civic-auth-main">
        <Link to="/" className="civic-auth-back">
          <ArrowLeft size={17} />
          Back to home
        </Link>

        <div className="auth-shell">
          {children}
        </div>
      </section>
    </div>
  );
}
