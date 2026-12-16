import { useNavigate } from 'react-router-dom';
import { createPortal } from 'react-dom';
import './AccountMenu.css';
import { useEffect, useRef, useState } from 'react';

import {
  User, Lock, LogOut, ChevronDown,
  Eye, EyeOff, Loader2, CheckCircle2,
} from 'lucide-react';

import Modal from './Modal';
import api, { apiErrorMessage } from '../../services/api';

const ROLE_LABELS = {
  citizen: 'Citizen',
  admin: 'Administrator',
  departmentOfficer: 'Department Officer',
};

function PasswordInput({ label, value, onChange, onFocus }) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="field">
      <span>{label}</span>

      <div className="input-wrap" style={{ position: 'relative' }}>
        <input
          aria-label={label}
          type={visible ? 'text' : 'password'}
          autoComplete={label === 'Current password'
            ? 'current-password'
            : 'new-password'}
          value={value}
          onChange={onChange}
          onFocus={onFocus}
          placeholder={label}
          style={{ paddingRight: '44px' }}
        />

        <button
          type="button"
          aria-label={`${visible ? 'Hide' : 'Show'} ${label.toLowerCase()}`}
          onClick={() => setVisible(v => !v)}
          style={{
            position: 'absolute',
            right: '10px',
            top: '50%',
            transform: 'translateY(-50%)',
            background: 'transparent',
            border: 'none',
            cursor: 'pointer',
            color: '#64748b',
            display: 'flex',
            padding: '5px',
          }}
        >
          {visible ? <EyeOff size={17} /> : <Eye size={17} />}
        </button>
      </div>
    </div>
  );
}

export function ChangePasswordForm({ user }) {
  const [form, setForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirm: '',
  });

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showRules, setShowRules] = useState(false);

  const minimum = user?.role === 'citizen' ? 8 : 12;

  const rules = [
    {
      label: `At least ${minimum} characters`,
      valid: [...form.newPassword].length >= minimum,
    },
    {
      label: 'One uppercase letter',
      valid: /[A-Z]/.test(form.newPassword),
    },
    {
      label: 'One lowercase letter',
      valid: /[a-z]/.test(form.newPassword),
    },
    {
      label: 'One number',
      valid: /[0-9]/.test(form.newPassword),
    },
    {
      label: 'One special character',
      valid: /[^A-Za-z0-9\s]/.test(form.newPassword),
    },
  ];

  const score = rules.filter(rule => rule.valid).length;

  const lengthValid =
    new TextEncoder().encode(form.newPassword).length <= 72;

  const passwordsMatch =
    form.confirm.length > 0 &&
    form.newPassword === form.confirm;

  const valid =
    form.currentPassword.length > 0 &&
    score === 5 &&
    lengthValid &&
    passwordsMatch &&
    form.newPassword !== form.currentPassword &&
    !busy;

  const set = key => e => {
    const value = e.target.value;

    setForm(previous => ({
      ...previous,
      [key]: value,
    }));

    setError('');
    setSuccess('');
  };

  async function submit(e) {
    e.preventDefault();

    if (!valid) return;

    setBusy(true);
    setError('');

    try {
      const { data } = await api.patch('/auth/change-password', {
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      });

      setSuccess(data.message);
      setShowRules(false);

      setForm({
        currentPassword: '',
        newPassword: '',
        confirm: '',
      });
    } catch (err) {
      setError(apiErrorMessage(err, 'Password change failed'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit}>
      <PasswordInput
        label="Current password"
        value={form.currentPassword}
        onChange={set('currentPassword')}
      />

      <PasswordInput
        label="New password"
        value={form.newPassword}
        onChange={set('newPassword')}
        onFocus={() => setShowRules(true)}
      />

      {(showRules || form.newPassword) && (
        <div style={{
          background: '#f8fafc',
          border: '1px solid #e2e8f0',
          borderRadius: '8px',
          padding: '13px',
          marginBottom: '12px',
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '13px',
            marginBottom: '10px',
          }}>
            <strong>Password requirements</strong>
            <span>{score}/5 met</span>
          </div>

          <div style={{
            display: 'flex',
            gap: '5px',
            marginBottom: '12px',
          }}>
            {rules.map((rule, index) => (
              <div key={rule.label} style={{
                flex: 1,
                height: '5px',
                borderRadius: '4px',
                background: index < score
                  ? score === 5 && lengthValid
                    ? '#16a34a'
                    : score >= 3 ? '#eab308' : '#ef4444'
                  : '#e2e8f0',
              }} />
            ))}
          </div>

          {rules.map(rule => (
            <div key={rule.label} style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '7px',
              fontSize: '12px',
              color: rule.valid ? '#15803d' : '#64748b',
            }}>
              {rule.valid
                ? <CheckCircle2 size={15} />
                : <span style={{
                    width: '15px',
                    height: '15px',
                    border: '1px solid currentColor',
                    borderRadius: '50%',
                  }} />}

              {rule.label}
            </div>
          ))}

          {score === 5 && lengthValid && (
            <small style={{ color: '#15803d' }}>
              All requirements satisfied.
            </small>
          )}

          {!lengthValid && (
            <small className="field-error">
              Password exceeds 72 bytes.
            </small>
          )}
        </div>
      )}

      <PasswordInput
        label="Confirm new password"
        value={form.confirm}
        onChange={set('confirm')}
      />

      {form.confirm && (
        <p style={{
          color: passwordsMatch ? '#15803d' : '#dc2626',
          fontSize: '12px',
        }}>
          {passwordsMatch
            ? 'Passwords match'
            : 'Passwords do not match'}
        </p>
      )}

      {form.newPassword &&
        form.newPassword === form.currentPassword && (
          <small className="field-error">
            New password must differ from current password.
          </small>
      )}

      {error && (
        <p className="alert alert-error" role="alert">
          {error}
        </p>
      )}

      {success && (
        <p className="alert alert-success" role="status">
          {success}
        </p>
      )}

      <button
        type="submit"
        className="btn btn-primary btn-block"
        disabled={!valid}
        style={{ marginTop: '12px' }}
      >
        {busy && <Loader2 size={16} className="spin" />}
        {busy ? 'Updating password…' : 'Update password'}
      </button>
    </form>
  );
}

export default function AccountMenu({ user, onLogout }) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [modal, setModal] = useState('');
  const container = useRef(null);

  useEffect(() => {
    if (!open) return;

    function closeOutside(e) {
      if (!container.current?.contains(e.target)) {
        setOpen(false);
      }
    }

    function closeEscape(e) {
      if (e.key === 'Escape') setOpen(false);
    }

    document.addEventListener('mousedown', closeOutside);
    document.addEventListener('keydown', closeEscape);

    return () => {
      document.removeEventListener('mousedown', closeOutside);
      document.removeEventListener('keydown', closeEscape);
    };
  }, [open]);

  const initials = (
    user?.name || 'User'
  ).split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(word => word[0].toUpperCase())
    .join('');

  const role = ROLE_LABELS[user?.role] || user?.role;

  function selectAction(action) {
    setOpen(false);

    if (action === 'profile') {
      const home =
        user?.role === 'admin' ? '/admin' :
        user?.role === 'departmentOfficer' ? '/officer' :
        '/citizen';

      navigate(`${home}/profile`);
      return;
    }

    setModal(action);
  }

  return (
    <div ref={container} style={{ position: 'relative' }}>
      <button
        type="button"
        className="nav-user topbar-user"
        aria-expanded={open}
        aria-label="Open account menu"
        onClick={() => setOpen(v => !v)}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '9px',
          background: 'transparent',
          border: 'none',
          cursor: 'pointer',
          padding: '4px',
        }}
      >
        <span className="avatar">{initials}</span>

        <span className="nav-user-text">
          <strong>{user?.name}</strong>
          <small>{role}</small>
        </span>

        <ChevronDown size={16} />
      </button>

      {open && (
        <div className="account-menu-popover" style={{
          position: 'absolute',
          top: 'calc(100% + 10px)',
          right: 0,
          width: '210px',
          background: '#fff',
          border: '1px solid #e2e8f0',
          borderRadius: '10px',
          padding: '6px',
          boxShadow: '0 8px 25px #00000018',
          zIndex: 100,
        }}>
          <button
            className="menu-item"
            type="button"
            onClick={() => selectAction('profile')}
          >
            <User size={16} /> My profile
          </button>

          <button
            className="menu-item"
            type="button"
            onClick={() => selectAction('password')}
          >
            <Lock size={16} /> Change password
          </button>

          <button
            className="menu-item danger"
            type="button"
            onClick={onLogout}
          >
            <LogOut size={16} /> Logout
          </button>
        </div>
      )}

      {modal && createPortal(
      <Modal
        open={Boolean(modal)}
        onClose={() => setModal('')}
        title={modal === 'profile' ? 'My profile' : 'Change password'}
      >
        {modal === 'profile' && (
          <dl className="detail-list">
            <div>
              <dt>Name</dt>
              <dd>{user?.name}</dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>{user?.email}</dd>
            </div>
            <div>
              <dt>Role</dt>
              <dd>{role}</dd>
            </div>

            {user?.department && (
              <div>
                <dt>Department</dt>
                <dd>{user.department}</dd>
              </div>
            )}
          </dl>
        )}

        {modal === 'password' && (
          <ChangePasswordForm user={user} />
        )}
      </Modal>,
      document.body
      )}
    </div>
  );
}