import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Eye, EyeOff, LogOut, RotateCcw } from 'lucide-react';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { Avatar } from '../components/Avatar';
import { useAuth } from '../context/AuthContext';
import { useTickets } from '../context/TicketContext';
import { useToast } from '../context/ToastContext';
import { UserRole } from '../types';
import { formatDate, validateEmail, validatePhone } from '../utils/formatters';

export function ProfileSettingsPage() {
  const { currentUser, updateProfile, changePassword, logout, refreshUsers } = useAuth();
  const { getUserComplaints, resetAllDemoData } = useTickets();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(currentUser?.fullName || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [profileError, setProfileError] = useState('');
  const [profileSaved, setProfileSaved] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [pwError, setPwError] = useState('');
  const [pwSuccess, setPwSuccess] = useState(false);

  const [confirmReset, setConfirmReset] = useState(false);

  const prefsKey = `resolveit_prefs_${currentUser?.id || 'guest'}`;
  const [prefs, setPrefs] = useState<{
    emailUpdates: boolean;
    statusAlerts: boolean;
    adminReplies: boolean;
  }>(() => {
    try {
      const saved = window.localStorage.getItem(prefsKey);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore storage errors
    }
    return { emailUpdates: true, statusAlerts: true, adminReplies: true };
  });

  const togglePref = (key: 'emailUpdates' | 'statusAlerts' | 'adminReplies') => {
    setPrefs((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      try {
        window.localStorage.setItem(prefsKey, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      showToast('Preferences saved', 'Your account settings have been updated.', 'info');
      return next;
    });
  };

  if (!currentUser) return null;

  const ticketCount = getUserComplaints(currentUser.id).length;

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    setProfileError('');
    setProfileSaved(false);

    if (fullName.trim().length < 2) {
      setProfileError('Please enter your full name.');
      return;
    }
    if (!validateEmail(email)) {
      setProfileError('Please enter a valid email address.');
      return;
    }
    if (!validatePhone(phone)) {
      setProfileError('Please enter a valid phone number.');
      return;
    }

    const result = updateProfile({ fullName, email, phone });
    if (!result.success) {
      setProfileError(result.error || 'Could not save changes.');
      return;
    }
    setProfileSaved(true);
    showToast('Profile updated', 'Your contact details have been saved.');
  };

  const handlePasswordSave = (e: React.FormEvent) => {
    e.preventDefault();
    setPwError('');
    setPwSuccess(false);

    if (!currentPassword) {
      setPwError('Please enter your current password.');
      return;
    }
    if (newPassword.length < 8) {
      setPwError('New password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwError('New passwords do not match.');
      return;
    }

    const result = changePassword(currentPassword, newPassword);
    if (!result.success) {
      setPwError(result.error || 'Unable to change password.');
      return;
    }

    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setPwSuccess(true);
    showToast('Password changed', 'Your account password has been updated.');
  };

  const handleLogout = () => {
    logout();
    showToast('Signed out', 'You have been logged out of ResolveIt.', 'info');
    navigate('/login');
  };

  const handleResetDemo = () => {
    resetAllDemoData();
    refreshUsers();
    setConfirmReset(false);
    showToast('Demo data restored', 'Sample complaints, users, and notifications were reset.', 'info');
  };

  return (
    <DashboardLayout
      title="Profile & Settings"
      breadcrumb="Customer Portal / Profile & Settings"
      role={UserRole.USER}
    >
      {/* Account Summary Header */}
      <div className="flex flex-col justify-between gap-6 rounded-2xl border border-[#EBDDD4] bg-white p-6 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <Avatar name={currentUser.fullName} src={currentUser.avatarUrl} size="lg" />
          <div>
            <h2 className="font-display text-xl font-bold text-[#3D3035]">
              {currentUser.fullName}
            </h2>
            <p className="text-sm text-[#6D5B63]">{currentUser.email}</p>
            <p className="mt-1 text-xs text-[#7A6870]">
              Member since {formatDate(currentUser.createdAt)} ·{' '}
              <span className="tabular-nums">{ticketCount}</span>{' '}
              {ticketCount === 1 ? 'complaint' : 'complaints'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex w-fit items-center gap-2 rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 transition-colors"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          <span>Sign out</span>
        </button>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Edit Profile */}
        <section className="rounded-2xl border border-[#EBDDD4] bg-white p-6 sm:p-8">
          <h3 className="font-display text-lg font-bold text-[#3D3035]">Personal information</h3>
          <p className="mt-1 text-sm text-[#6D5B63]">
            Update the name, email address, and phone number associated with your account.
          </p>

          {profileError && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
              <span>{profileError}</span>
            </div>
          )}
          {profileSaved && (
            <div className="mt-4 flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>Profile changes saved successfully.</span>
            </div>
          )}

          <form onSubmit={handleProfileSave} noValidate className="mt-5 space-y-4">
            <div>
              <label htmlFor="prof-name" className="block text-sm font-medium text-[#3D3035]">
                Full name
              </label>
              <input
                id="prof-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#DFCFC5] bg-white px-3.5 py-2.5 text-sm text-[#3D3035] focus:outline-2 focus:outline-offset-0 focus:outline-[#D989AC]"
              />
            </div>

            <div>
              <label htmlFor="prof-email" className="block text-sm font-medium text-[#3D3035]">
                Email address
              </label>
              <input
                id="prof-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#DFCFC5] bg-white px-3.5 py-2.5 text-sm text-[#3D3035] focus:outline-2 focus:outline-offset-0 focus:outline-[#D989AC]"
              />
            </div>

            <div>
              <label htmlFor="prof-phone" className="block text-sm font-medium text-[#3D3035]">
                Phone number
              </label>
              <input
                id="prof-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#DFCFC5] bg-white px-3.5 py-2.5 text-sm text-[#3D3035] focus:outline-2 focus:outline-offset-0 focus:outline-[#D989AC]"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="rounded-lg bg-[#D989AC] px-5 py-2.5 text-sm font-semibold text-[#3D3035] hover:bg-[#E8A0BF] transition-colors"
              >
                Save Changes
              </button>
            </div>
          </form>
        </section>

        {/* Change Password */}
        <section className="rounded-2xl border border-[#EBDDD4] bg-white p-6 sm:p-8">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="font-display text-lg font-bold text-[#3D3035]">Change password</h3>
              <p className="mt-1 text-sm text-[#6D5B63]">
                Use at least 8 characters to keep your demo account secure.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowPasswords((v) => !v)}
              aria-label={showPasswords ? 'Hide passwords' : 'Show passwords'}
              className="rounded-lg p-2 text-[#7A6870] hover:bg-[#F7E7CE]/55 hover:text-[#3D3035]"
            >
              {showPasswords ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          {pwError && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
              <span>{pwError}</span>
            </div>
          )}
          {pwSuccess && (
            <div className="mt-4 flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>Password updated successfully.</span>
            </div>
          )}

          <form onSubmit={handlePasswordSave} noValidate className="mt-5 space-y-4">
            <div>
              <label htmlFor="pw-current" className="block text-sm font-medium text-[#3D3035]">
                Current password
              </label>
              <input
                id="pw-current"
                type={showPasswords ? 'text' : 'password'}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#DFCFC5] bg-white px-3.5 py-2.5 text-sm text-[#3D3035] focus:outline-2 focus:outline-offset-0 focus:outline-[#D989AC]"
              />
            </div>

            <div>
              <label htmlFor="pw-new" className="block text-sm font-medium text-[#3D3035]">
                New password
              </label>
              <input
                id="pw-new"
                type={showPasswords ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 8 characters"
                className="mt-1.5 w-full rounded-lg border border-[#DFCFC5] bg-white px-3.5 py-2.5 text-sm text-[#3D3035] focus:outline-2 focus:outline-offset-0 focus:outline-[#D989AC]"
              />
            </div>

            <div>
              <label htmlFor="pw-confirm" className="block text-sm font-medium text-[#3D3035]">
                Confirm new password
              </label>
              <input
                id="pw-confirm"
                type={showPasswords ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#DFCFC5] bg-white px-3.5 py-2.5 text-sm text-[#3D3035] focus:outline-2 focus:outline-offset-0 focus:outline-[#D989AC]"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="rounded-lg bg-[#D989AC] px-5 py-2.5 text-sm font-semibold text-[#3D3035] hover:bg-[#E8A0BF] transition-colors"
              >
                Update Password
              </button>
            </div>
          </form>
        </section>
      </div>

      {/* Account Settings */}
      <section className="mt-6 rounded-2xl border border-[#EBDDD4] bg-white p-6 sm:p-8">
        <h3 className="font-display text-lg font-bold text-[#3D3035]">Account settings</h3>
        <p className="mt-1 text-sm text-[#6D5B63]">
          Manage how you prefer to receive complaint status updates and responses.
        </p>

        <div className="mt-5 divide-y divide-[#F1E6DF]">
          {[
            {
              key: 'statusAlerts' as const,
              title: 'Complaint status notifications',
              description: 'Receive an in-app notification whenever a ticket changes status.',
            },
            {
              key: 'adminReplies' as const,
              title: 'Administrator response alerts',
              description: 'Highlight new replies posted by the ResolveIt support team.',
            },
            {
              key: 'emailUpdates' as const,
              title: 'Email summary preference',
              description: 'Saved for future email delivery once a backend service such as Supabase is connected.',
            },
          ].map((item) => {
            const enabled = prefs[item.key];
            return (
              <div
                key={item.key}
                className="flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#3D3035]">{item.title}</p>
                  <p className="mt-0.5 text-xs text-[#6D5B63]">{item.description}</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={enabled}
                  onClick={() => togglePref(item.key)}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D989AC] ${
                    enabled ? 'bg-[#D989AC]' : 'bg-[#EBDDD4]'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition-transform ${
                      enabled ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Demo Storage Note */}
      <section className="mt-6 flex flex-col justify-between gap-4 rounded-2xl border border-[#EBDDD4] bg-[#FFF9F5] p-6 sm:flex-row sm:items-center">
        <div>
          <h3 className="text-sm font-semibold text-[#3D3035]">Local demonstration data</h3>
          <p className="mt-1 text-xs leading-relaxed text-[#6D5B63]">
            Accounts, complaints, and notifications are persisted in your browser’s localStorage for this university HCI project.
          </p>
        </div>
        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex w-fit shrink-0 items-center gap-2 rounded-lg border border-[#DFCFC5] bg-white px-4 py-2 text-xs font-semibold text-[#53434A] hover:bg-[#F7E7CE]/55 transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset demo data</span>
          </button>
        ) : (
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={handleResetDemo}
              className="rounded-lg bg-red-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-red-700"
            >
              Confirm reset
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="rounded-lg border border-[#DFCFC5] bg-white px-3.5 py-2 text-xs font-semibold text-[#53434A] hover:bg-[#FFF9F5]"
            >
              Cancel
            </button>
          </div>
        )}
      </section>
    </DashboardLayout>
  );
}
