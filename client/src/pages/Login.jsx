import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogIn, Mail, Lock, AlertCircle, Loader2 } from 'lucide-react';
import { useAuth, roleHome } from '../context/AuthContext';
import { apiErrorMessage } from '../services/api';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const next = {};
    if (!form.email.trim()) next.email = 'Email is required.';
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = 'Enter a valid email address.';
    if (!form.password) next.password = 'Password is required.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;
    setSubmitting(true);
    try {
      const user = await login(form.email.trim(), form.password);
      navigate(roleHome(user.role), { replace: true });
    } catch (error) {
      // Invalid credentials: show the server's message inline. The api
      // interceptor skips redirects for /auth/login, so there is no loop.
      setServerError(apiErrorMessage(error, 'Invalid email or password.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-shell">
      <form className="card auth-card" onSubmit={onSubmit} noValidate>
        <div className="auth-icon"><LogIn size={21} /></div>
        <h1>Welcome back</h1>
        <p className="muted">Sign in to CivicPulse with your account.</p>


        {serverError && (
          <div className="alert alert-error" role="alert">
            <AlertCircle size={16} /> <span>{serverError}</span>
          </div>
        )}

        <label className="field">
          <span>Email</span>
          <div className="input-wrap">
            <Mail size={16} className="input-icon" />
            <input
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@example.com"
              aria-invalid={Boolean(errors.email)}
            />
          </div>
          {errors.email && <small className="field-error">{errors.email}</small>}
        </label>

        <label className="field">
          <span>Password</span>
          <div className="input-wrap">
            <Lock size={16} className="input-icon" />
            <input
              type="password"
              autoComplete="current-password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Your password"
              aria-invalid={Boolean(errors.password)}
            />
          </div>
          {errors.password && <small className="field-error">{errors.password}</small>}
        </label>

        <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
          {submitting ? <><Loader2 size={16} className="spin" /> Signing in…</> : 'Sign in'}
        </button>

        <p className="auth-alt">
          New to CivicPulse? <Link to="/register">Create a citizen account</Link>
        </p>
        <p className="muted small">
          Department officers and admins sign in here with the account created for them.
        </p>
      </form>
    </div>
  );
}
