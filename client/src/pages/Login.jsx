import CivicAuthLayout from '../components/CivicAuthLayout';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import {
  LogIn, Mail, Lock, AlertCircle,
  Loader2, Eye, EyeOff,
} from 'lucide-react';

import { useAuth, roleHome } from '../context/AuthContext';
import { apiErrorMessage } from '../services/api';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: '',
    password: '',
  });

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const validate = () => {
    const next = {};

    if (!form.email.trim()) {
      next.email = 'Email is required.';
    } else if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) {
      next.email = 'Enter a valid email address.';
    }

    if (!form.password) {
      next.password = 'Password is required.';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    if (!validate() || submitting) return;

    setSubmitting(true);

    try {
      const user = await login(
        form.email.trim(),
        form.password
      );

      navigate(roleHome(user.role), { replace: true });
    } catch (error) {
      setServerError(
        apiErrorMessage(error, 'Invalid email or password.')
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <CivicAuthLayout>
      <form
        className="card auth-card"
        onSubmit={onSubmit}
        noValidate
      >
        <div className="auth-icon">
          <LogIn size={21} />
        </div>

        <h1>Welcome back</h1>

        <p className="muted">
          Sign in to CivicPulse with your account.
        </p>

        {serverError && (
          <div className="alert alert-error" role="alert">
            <AlertCircle size={16} />
            <span>{serverError}</span>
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
              onChange={(e) => {
                setForm({
                  ...form,
                  email: e.target.value,
                });
                setErrors(previous => ({
                  ...previous,
                  email: '',
                }));
                setServerError('');
              }}
              placeholder="you@example.com"
              aria-invalid={Boolean(errors.email)}
            />
          </div>

          {errors.email && (
            <small className="field-error">
              {errors.email}
            </small>
          )}
        </label>

        <div className="field">
          <label
            htmlFor="login-password"
            style={{ fontWeight: 600 }}
          >
            Password
          </label>

          <div
            className="input-wrap"
            style={{ position: 'relative' }}
          >
            <Lock size={16} className="input-icon" />

            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              value={form.password}
              onChange={(e) => {
                setForm({
                  ...form,
                  password: e.target.value,
                });
                setErrors(previous => ({
                  ...previous,
                  password: '',
                }));
                setServerError('');
              }}
              placeholder="Your password"
              aria-invalid={Boolean(errors.password)}
              style={{ paddingRight: '44px' }}
            />

            <button
              type="button"
              onClick={() => setShowPassword(previous => !previous)}
              aria-label={
                showPassword ? 'Hide password' : 'Show password'
              }
              style={{
                position: 'absolute',
                right: '10px',
                top: '50%',
                transform: 'translateY(-50%)',
                border: 'none',
                background: 'transparent',
                cursor: 'pointer',
                color: '#64748b',
                padding: '5px',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              {showPassword
                ? <EyeOff size={18} />
                : <Eye size={18} />}
            </button>
          </div>

          {errors.password && (
            <small className="field-error">
              {errors.password}
            </small>
          )}
        </div>

        <button
          type="submit"
          className="btn btn-primary btn-block"
          disabled={submitting}
        >
          {submitting ? (
            <>
              <Loader2 size={16} className="spin" />
              Signing in…
            </>
          ) : (
            'Sign in'
          )}
        </button>

        <p className="auth-alt">
          New to CivicPulse?{' '}
          <Link to="/register">Create a citizen account</Link>
        </p>

        <p className="muted small">
          Department officers and admins sign in here
          with the account created for them.
        </p>
      </form>
    </CivicAuthLayout>
  );
}