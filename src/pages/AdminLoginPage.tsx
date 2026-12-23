import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { Logo } from '../components/Logo';
import { CloseBackButton } from '../components/CloseBackButton';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { DEMO_CREDENTIALS } from '../data/seedData';
import { UserRole } from '../types';
import { validateEmail } from '../utils/formatters';

export function AdminLoginPage() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!validateEmail(email)) {
      setError('Please enter a valid administrator email address.');
      return;
    }
    if (!password) {
      setError('Please enter your administrator password.');
      return;
    }

    setIsSubmitting(true);
    window.setTimeout(() => {
      const result = login(email, password, rememberMe, UserRole.ADMIN);
      setIsSubmitting(false);
      if (!result.success) {
        setError(result.error || 'Administrator sign-in failed.');
        return;
      }
      showToast('Admin session started', `Welcome, ${result.user?.fullName}.`);
      navigate('/admin/dashboard', { replace: true });
    }, 220);
  };

  const fillDemoAdmin = () => {
    setEmail(DEMO_CREDENTIALS.admin.email);
    setPassword(DEMO_CREDENTIALS.admin.password);
    setError('');
  };

  return (
    <div className="flex min-h-screen flex-col justify-between bg-[#32262B] px-4 py-8 text-white sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between">
        <Logo variant="light" to="/" />
        <CloseBackButton variant="dark" fallbackTo="/" label="Close admin login and go back" />
      </div>

      <div className="mx-auto my-12 w-full max-w-md">
        <div className="rounded-2xl border border-white/10 bg-white p-7 text-[#3D3035] shadow-2xl sm:p-9">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#3D3035] text-[#E8A0BF]">
            <ShieldCheck className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="mt-5 font-display text-2xl font-bold tracking-tight text-[#3D3035]">
            Admin Portal Sign In
          </h1>
          <p className="mt-1.5 text-sm text-[#6D5B63]">
            Authorized support operations access to manage complaints, responses, and customer accounts.
          </p>

          {error && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3.5 text-sm text-red-800"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            <div>
              <label htmlFor="admin-email" className="block text-sm font-medium text-[#3D3035]">
                Administrator email
              </label>
              <input
                id="admin-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@resolveit.demo"
                className="mt-1.5 w-full rounded-lg border border-[#DFCFC5] bg-white px-3.5 py-2.5 text-sm text-[#3D3035] placeholder:text-[#9A8890] focus:outline-2 focus:outline-offset-0 focus:outline-[#D989AC]"
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="block text-sm font-medium text-[#3D3035]">
                Password
              </label>
              <div className="relative mt-1.5">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  className="w-full rounded-lg border border-[#DFCFC5] bg-white py-2.5 pl-3.5 pr-11 text-sm text-[#3D3035] placeholder:text-[#9A8890] focus:outline-2 focus:outline-offset-0 focus:outline-[#D989AC]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-[#7A6870] hover:bg-[#F7E7CE]/55 hover:text-[#3D3035]"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="inline-flex cursor-pointer items-center gap-2 text-[#53434A]">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-[#DFCFC5] text-[#3D3035] focus:ring-[#D989AC]"
                />
                <span>Keep me signed in</span>
              </label>
              <Link to="/login" className="font-medium text-[#9D436D] hover:underline">
                Customer login
              </Link>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-2 w-full rounded-lg bg-[#D989AC] px-4 py-2.5 text-sm font-semibold text-[#3D3035] hover:bg-[#E8A0BF] disabled:opacity-60 transition-colors"
            >
              {isSubmitting ? 'Verifying…' : 'Sign in to Admin Portal'}
            </button>
          </form>

          {/* Demo Admin Quick Fill */}
          <div className="mt-6 rounded-xl border border-[#EBDDD4] bg-[#F7E7CE]/45 p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0 text-xs text-[#53434A]">
                <p className="font-semibold text-[#3D3035]">Demo Admin Credentials</p>
                <p className="mt-1 font-mono">{DEMO_CREDENTIALS.admin.email}</p>
                <p className="font-mono">{DEMO_CREDENTIALS.admin.password}</p>
              </div>
              <button
                type="button"
                onClick={fillDemoAdmin}
                className="shrink-0 rounded-lg border border-[#DFCFC5] bg-white px-3 py-1.5 text-xs font-semibold text-[#3D3035] hover:bg-[#FFF9F5] transition-colors whitespace-nowrap"
              >
                Use Demo
              </button>
            </div>
          </div>
        </div>
      </div>

      <p className="text-center text-xs text-[#9A8890]">
        ResolveIt Administration · Demonstration environment using localStorage
      </p>
    </div>
  );
}
