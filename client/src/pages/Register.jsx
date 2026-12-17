import CivicAuthLayout from '../components/CivicAuthLayout';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import {
  UserPlus, User, Mail, Lock, AlertCircle,
  Loader2, ShieldCheck, Eye, EyeOff,
  CheckCircle2, Circle,
} from 'lucide-react';

import { useAuth, roleHome } from '../context/AuthContext';
import { apiErrorMessage } from '../services/api';

const PASSWORD_RULES = [
  {
    label: 'At least 8 characters',
    test: value => [...value].length >= 8,
  },
  {
    label: 'At least one uppercase letter',
    test: value => /[A-Z]/.test(value),
  },
  {
    label: 'At least one lowercase letter',
    test: value => /[a-z]/.test(value),
  },
  {
    label: 'At least one number',
    test: value => /[0-9]/.test(value),
  },
  {
    label: 'At least one special character',
    test: value => /[^A-Za-z0-9\s]/.test(value),
  },
];

function PasswordField({
  id,
  label,
  value,
  onChange,
  onFocus,
  onBlur,
  placeholder,
  invalid,
  describedBy,
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="field">
      <label htmlFor={id} style={{ fontWeight: 600 }}>
        {label}
      </label>

      <div className="input-wrap" style={{ position: 'relative' }}>
        <Lock size={16} className="input-icon" />

        <input
          id={id}
          type={visible ? 'text' : 'password'}
          autoComplete="new-password"
          value={value}
          onChange={onChange}
          onFocus={onFocus}
          onBlur={onBlur}
          placeholder={placeholder}
          aria-invalid={Boolean(invalid)}
          aria-describedby={describedBy}
          style={{ paddingRight: '44px' }}
        />

        <button
          type="button"
          aria-label={`${visible ? 'Hide' : 'Show'} ${label.toLowerCase()}`}
          onClick={() => setVisible(previous => !previous)}
          style={{
            position: 'absolute',
            right: '10px',
            top: '50%',
            transform: 'translateY(-50%)',
            background: 'transparent',
            border: 'none',
            cursor: 'pointer',
            color: '#64748b',
            padding: '5px',
            display: 'flex',
            alignItems: 'center',
          }}
        >
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </div>
  );
}

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirm: '',
  });

  const [touched, setTouched] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showRules, setShowRules] = useState(false);

  const rules = PASSWORD_RULES.map(rule => ({
    ...rule,
    valid: rule.test(form.password),
  }));

  const score = rules.filter(rule => rule.valid).length;

  const tooLong =
    new TextEncoder().encode(form.password).length > 72;

  const passwordValid = score === 5 && !tooLong;

  const passwordsMatch =
    form.confirm.length > 0 &&
    form.confirm === form.password;

  const validName =
    form.name.trim().length >= 2 &&
    form.name.trim().length <= 50;

  const validEmail =
    /^\S+@\S+\.\S+$/.test(form.email.trim());

  const canSubmit =
    validName &&
    validEmail &&
    passwordValid &&
    passwordsMatch &&
    !submitting;

  const setField = (key) => (event) => {
    const value = event.target.value;

    setForm(previous => ({
      ...previous,
      [key]: value,
    }));

    setServerError('');
  };

  const touch = (key) => () => {
    setTouched(previous => ({
      ...previous,
      [key]: true,
    }));
  };

  async function onSubmit(event) {
    event.preventDefault();

    if (!canSubmit) return;

    setSubmitting(true);
    setServerError('');

    try {
      const user = await register(
        form.name.trim(),
        form.email.trim(),
        form.password
      );

      navigate(roleHome(user.role), { replace: true });
    } catch (error) {
      setServerError(
        apiErrorMessage(error, 'Registration failed. Please try again.')
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <CivicAuthLayout>
      <form
        className="card auth-card"
        onSubmit={onSubmit}
        noValidate
      >
        <div className="auth-icon">
          <UserPlus size={21} />
        </div>

        <h1>Create your account</h1>

        <p className="muted">
          Register as a citizen to report and track civic issues.
        </p>

        <div className="alert alert-info">
          <ShieldCheck size={16} />

          <span>
            Public registration creates a <strong>citizen</strong> account.
            Department officers are created by an admin.
          </span>
        </div>

        {serverError && (
          <div className="alert alert-error" role="alert">
            <AlertCircle size={16} />
            <span>{serverError}</span>
          </div>
        )}

        {/* Full name */}
        <label className="field">
          <span>Full name</span>

          <div className="input-wrap">
            <User size={16} className="input-icon" />

            <input
              type="text"
              autoComplete="name"
              value={form.name}
              maxLength={50}
              onChange={setField('name')}
              onBlur={touch('name')}
              placeholder="Your name"
              aria-invalid={Boolean(touched.name && !validName)}
            />
          </div>
        </label>

        {touched.name && !validName && (
          <small className="field-error">
            Name must contain 2–50 characters.
          </small>
        )}

        {/* Email */}
        <label className="field">
          <span>Email</span>

          <div className="input-wrap">
            <Mail size={16} className="input-icon" />

            <input
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={setField('email')}
              onBlur={touch('email')}
              placeholder="you@example.com"
              aria-invalid={Boolean(touched.email && !validEmail)}
            />
          </div>
        </label>

        {touched.email && !validEmail && (
          <small className="field-error">
            Enter a valid email address.
          </small>
        )}

        {/* Password */}
        <PasswordField
          id="register-password"
          label="Password"
          value={form.password}
          onChange={setField('password')}
          onFocus={() => setShowRules(true)}
          onBlur={touch('password')}
          placeholder="Create your password"
          invalid={touched.password && !passwordValid}
          describedBy={
            showRules || form.password
              ? 'password-rules'
              : undefined
          }
        />

        {/* Live password validation */}
        {(showRules || form.password.length > 0) && (
          <div
            id="password-rules"
            style={{
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              padding: '12px',
              borderRadius: '8px',
              marginBottom: '10px',
            }}
          >
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '9px',
            }}>
              <strong style={{ fontSize: '13px' }}>
                Password requirements
              </strong>

              <span style={{
                fontSize: '12px',
                color: passwordValid ? '#15803d' : '#64748b',
                fontWeight: 600,
              }}>
                {score}/5 met
              </span>
            </div>

            {/* Validation progress indicator */}
            <div style={{
              display: 'flex',
              gap: '5px',
              marginBottom: '12px',
            }}>
              {rules.map((rule, index) => (
                <div
                  key={rule.label}
                  style={{
                    flex: 1,
                    height: '5px',
                    borderRadius: '4px',
                    background:
                      index < score
                        ? score === 5 && !tooLong
                          ? '#16a34a'
                          : score >= 3
                            ? '#eab308'
                            : '#ef4444'
                        : '#e2e8f0',
                  }}
                />
              ))}
            </div>

            {rules.map(rule => (
              <div
                key={rule.label}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '12px',
                  marginBottom: '7px',
                  color: rule.valid ? '#15803d' : '#64748b',
                }}
              >
                {rule.valid
                  ? <CheckCircle2 size={15} />
                  : <Circle size={15} />}

                {rule.label}
              </div>
            ))}

            {tooLong && (
              <small className="field-error">
                Password exceeds the maximum length of 72 bytes.
              </small>
            )}

            {passwordValid && (
              <small style={{
                color: '#15803d',
                fontWeight: 600,
              }}>
                All password requirements satisfied.
              </small>
            )}
          </div>
        )}

        {/* Confirm password */}
        <PasswordField
          id="register-confirm"
          label="Confirm password"
          value={form.confirm}
          onChange={setField('confirm')}
          onBlur={touch('confirm')}
          placeholder="Repeat your password"
          invalid={
            (touched.confirm || form.confirm.length > 0) &&
            !passwordsMatch
          }
          describedBy="password-match-feedback"
        />

        <div id="password-match-feedback" aria-live="polite">
          {(form.confirm.length > 0 || touched.confirm) && (
            passwordsMatch ? (
              <small style={{
                color: '#15803d',
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
              }}>
                <CheckCircle2 size={14} />
                Passwords match
              </small>
            ) : (
              <small className="field-error">
                Passwords do not match.
              </small>
            )
          )}
        </div>

        <button
          type="submit"
          className="btn btn-primary btn-block"
          disabled={!canSubmit}
        >
          {submitting ? (
            <>
              <Loader2 size={16} className="spin" />
              Creating account…
            </>
          ) : (
            'Create account'
          )}
        </button>

        <p className="auth-alt">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </form>
    </CivicAuthLayout>
  );
}