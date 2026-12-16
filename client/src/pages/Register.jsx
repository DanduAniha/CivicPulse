import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus, User, Mail, Lock, AlertCircle, Loader2, ShieldCheck } from 'lucide-react';
import { useAuth, roleHome } from '../context/AuthContext';
import { apiErrorMessage } from '../services/api';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Name is required.';
    else if (form.name.trim().length < 2) next.name = 'Name must be at least 2 characters.';
    if (!form.email.trim()) next.email = 'Email is required.';
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = 'Enter a valid email address.';
    if (!form.password) next.password = 'Password is required.';
    else if (form.password.length < 8) next.password = 'Password must be at least 8 characters.';
    if (form.confirm !== form.password) next.confirm = 'Passwords do not match.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;
    setSubmitting(true);
    try {
      const user = await register(form.name.trim(), form.email.trim(), form.password);
      navigate(roleHome(user.role), { replace: true });
    } catch (error) {
      setServerError(apiErrorMessage(error, 'Registration failed. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  const field = (label, icon, input) => (
    <label className="field">
      <span>{label}</span>
      <div className="input-wrap">
        {icon}
        {input}
      </div>
    </label>
  );

  return (
    <div className="auth-shell">
      <form className="card auth-card" onSubmit={onSubmit} noValidate>
        <div className="auth-icon"><UserPlus size={21} /></div>
        <h1>Create your account</h1>
        <p className="muted">Register as a citizen to report and track civic issues.</p>


        <div className="alert alert-info">
          <ShieldCheck size={16} />
          <span>Public registration creates a <strong>citizen</strong> account. Department officers are created by an admin.</span>
        </div>

        {serverError && (
          <div className="alert alert-error" role="alert">
            <AlertCircle size={16} /> <span>{serverError}</span>
          </div>
        )}

        {field('Full name', <User size={16} className="input-icon" />,
          <input type="text" autoComplete="name" value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Your name" aria-invalid={Boolean(errors.name)} />)}
        {errors.name && <small className="field-error">{errors.name}</small>}

        {field('Email', <Mail size={16} className="input-icon" />,
          <input type="email" autoComplete="email" value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="you@example.com" aria-invalid={Boolean(errors.email)} />)}
        {errors.email && <small className="field-error">{errors.email}</small>}

        {field('Password', <Lock size={16} className="input-icon" />,
          <input type="password" autoComplete="new-password" value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            placeholder="At least 8 characters" aria-invalid={Boolean(errors.password)} />)}
        {errors.password && <small className="field-error">{errors.password}</small>}

        {field('Confirm password', <Lock size={16} className="input-icon" />,
          <input type="password" autoComplete="new-password" value={form.confirm}
            onChange={(e) => setForm({ ...form, confirm: e.target.value })}
            placeholder="Repeat your password" aria-invalid={Boolean(errors.confirm)} />)}
        {errors.confirm && <small className="field-error">{errors.confirm}</small>}

        <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
          {submitting ? <><Loader2 size={16} className="spin" /> Creating account…</> : 'Create account'}
        </button>

        <p className="auth-alt">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </form>
    </div>
  );
}
