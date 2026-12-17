import { useState } from 'react';
import { Link } from 'react-router-dom';

import {
  LayoutDashboard, Camera, ClipboardList, Users,
  SearchCheck, BarChart3, Loader2, CheckCircle2,
  Lock, Mail, User, Building2, ShieldCheck, ArrowLeft,
} from 'lucide-react';

import DashboardLayout from '../components/dashboard/DashboardLayout';
import { ChangePasswordForm } from '../components/dashboard/AccountMenu';
import { useAuth, roleHome } from '../context/AuthContext';
import './ProfilePage.css';

const NAV_ITEMS = {
  citizen: [
    { key: 'citizen-overview', to: '/citizen', label: 'Overview', icon: LayoutDashboard },
    { key: 'citizen-report', to: '/citizen/report', label: 'Report Issue', icon: Camera },
    { key: 'citizen-my', to: '/citizen/my-complaints', label: 'My Complaints', icon: ClipboardList },
    { key: 'citizen-community', to: '/citizen/community', label: 'Community Issues', icon: Users },
    { key: 'citizen-track', to: '/citizen/track', label: 'Track Status', icon: SearchCheck },
  ],

  admin: [
    { key: 'admin-overview', to: '/admin', label: 'Overview', icon: LayoutDashboard },
    { key: 'admin-officers', to: '/admin/officers', label: 'Officers', icon: Users },
    { key: 'admin-complaints', to: '/admin/complaints', label: 'Complaints', icon: ClipboardList },
    { key: 'admin-analytics', to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
  ],

  departmentOfficer: [
    { key: 'officer-overview', to: '/officer', label: 'Overview', icon: LayoutDashboard },
    { key: 'officer-assigned', to: '/officer/assigned', label: 'Assigned Complaints', icon: ClipboardList },
    { key: 'officer-pending', to: '/officer/pending', label: 'Pending Issues', icon: Loader2 },
    { key: 'officer-resolved', to: '/officer/resolved', label: 'Resolved Issues', icon: CheckCircle2 },
  ],
};

const ROLE_LABELS = {
  citizen: 'Citizen',
  admin: 'Administrator',
  departmentOfficer: 'Department Officer',
};

export default function ProfilePage() {
  const { user } = useAuth();
  const [showPasswordForm, setShowPasswordForm] = useState(false);

  const role = ROLE_LABELS[user?.role] || user?.role;
  const items = NAV_ITEMS[user?.role] || [];

  const initials = (user?.name || 'User')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(word => word[0].toUpperCase())
    .join('');

  return (
    <DashboardLayout
      items={items}
      title="My profile"
      subtitle="View your account details and manage your password."
      actions={
        <Link
          to={roleHome(user?.role)}
          className="btn btn-outline btn-sm"
        >
          <ArrowLeft size={15} /> Dashboard
        </Link>
      }
    >
      <div className="profile-page">
        <section className="profile-hero">
          <div className="profile-avatar">{initials}</div>

          <div className="profile-identity">
            <h1>{user?.name}</h1>
            <p>{user?.email}</p>

            <span className="profile-role">
              <ShieldCheck size={15} /> {role}
            </span>
          </div>
        </section>

        <div className="profile-grid">
          <section className="card profile-panel">
            <div className="profile-panel-heading">
              <User size={20} />
              <h2>Personal information</h2>
            </div>

            <div className="profile-detail">
              <User size={19} />
              <div>
                <small>Full name</small>
                <strong>{user?.name || '—'}</strong>
              </div>
            </div>

            <div className="profile-detail">
              <Mail size={19} />
              <div>
                <small>Email address</small>
                <strong>{user?.email || '—'}</strong>
              </div>
            </div>

            <div className="profile-detail">
              <ShieldCheck size={19} />
              <div>
                <small>Account role</small>
                <strong>{role}</strong>
              </div>
            </div>

            {user?.department && (
              <div className="profile-detail">
                <Building2 size={19} />
                <div>
                  <small>Department</small>
                  <strong style={{
                    textTransform: 'capitalize',
                  }}>
                    {user.department}
                  </strong>
                </div>
              </div>
            )}
          </section>

          <section className="card profile-panel">
            <div className="profile-panel-heading">
              <ShieldCheck size={20} />
              <h2>Account security</h2>
            </div>

            <div className="profile-security">
              <div className="profile-security-icon">
                <Lock size={24} />
              </div>

              <div>
                <h3>Password</h3>
                <p className="muted">
                  Update your password using your
                  current password.
                </p>
              </div>
            </div>

            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setShowPasswordForm(v => !v)}
            >
              <Lock size={16} />
              {showPasswordForm
                ? 'Cancel password change'
                : 'Change password'}
            </button>

            {showPasswordForm && (
              <div className="profile-password-form">
                <ChangePasswordForm user={user} />
              </div>
            )}
          </section>
        </div>
      </div>
    </DashboardLayout>
  );
}