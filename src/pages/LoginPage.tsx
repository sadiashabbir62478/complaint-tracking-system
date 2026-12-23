import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { Logo } from '../components/Logo';
import { CloseBackButton } from '../components/CloseBackButton';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { APP_IMAGES, DEMO_CREDENTIALS } from '../data/seedData';
import { UserRole } from '../types';
import { validateEmail } from '../utils/formatters';

export function LoginPage() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from || '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Forgot password inline mode
  const [showForgot, setShowForgot] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetError, setResetError] = useState('');
  const [resetSent, setResetSent] = useState(false);

  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setResetError('');
    if (!validateEmail(resetEmail)) {
      setResetError('Please enter a valid email address.');
      return;
    }
    setResetSent(true);
    showToast(
      'Reset instructions prepared',
      'In this local demo, use the demo password or contact the admin to update credentials.',
      'info'
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!validateEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setIsSubmitting(true);
    window.setTimeout(() => {
      const result = login(email, password, rememberMe, UserRole.USER);
      setIsSubmitting(false);
      if (!result.success) {
        setError(result.error || 'Unable to sign in. Please check your credentials.');
        return;
      }
      showToast('Welcome back', `Signed in as ${result.user?.fullName}.`);
      navigate(from, { replace: true });
    }, 220);
  };

  const fillDemoUser = () => {
    setEmail(DEMO_CREDENTIALS.user.email);
    setPassword(DEMO_CREDENTIALS.user.password);
    setError('');
  };

  return (
    <div className="grid min-h-screen grid-cols-1 bg-white lg:grid-cols-12">
      {/* Left Form Column */}
      <div className="flex flex-col justify-between px-6 py-8 sm:px-10 lg:col-span-6 lg:px-16">
        <div className="flex items-center justify-between">
          <Logo variant="dark" to="/" />
          <CloseBackButton fallbackTo="/" label="Close sign in and go back" />
        </div>

        <div className="mx-auto my-12 w-full max-w-md">
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#3D3035]">
            Customer sign in
          </h1>
          <p className="mt-2 text-sm text-[#6D5B63]">
            Log in to submit new complaints, view updates, and track open support tickets.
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

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
            <div>
              <label htmlFor="login-email" className="block text-sm font-medium text-[#3D3035]">
                Email address
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1.5 w-full rounded-lg border border-[#DFCFC5] bg-white px-3.5 py-2.5 text-sm text-[#3D3035] placeholder:text-[#9A8890] focus:outline-2 focus:outline-offset-0 focus:outline-[#D989AC]"
              />
            </div>

            <div>
              <label htmlFor="login-password" className="block text-sm font-medium text-[#3D3035]">
                Password
              </label>
              <div className="relative mt-1.5">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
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
                <span>Remember me</span>
              </label>
              <button
                type="button"
                onClick={() => {
                  setResetEmail(email);
                  setResetError('');
                  setResetSent(false);
                  setShowForgot(true);
                }}
                className="font-medium text-[#9D436D] hover:underline"
              >
                Forgot password?
              </button>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-lg bg-[#D989AC] px-4 py-2.5 text-sm font-semibold text-[#3D3035] hover:bg-[#E8A0BF] disabled:opacity-60 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D989AC]"
            >
              {isSubmitting ? 'Signing in…' : 'Login'}
            </button>
          </form>

          {/* Demo Helper */}
          <div className="mt-6 rounded-xl border border-[#EBDDD4] bg-[#F7E7CE]/45 p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0 text-xs text-[#53434A]">
                <p className="font-semibold text-[#3D3035]">Demo Customer Account</p>
                <p className="mt-1 font-mono">{DEMO_CREDENTIALS.user.email}</p>
                <p className="font-mono">{DEMO_CREDENTIALS.user.password}</p>
              </div>
              <button
                type="button"
                onClick={fillDemoUser}
                className="shrink-0 rounded-lg border border-[#DFCFC5] bg-white px-3 py-1.5 text-xs font-semibold text-[#3D3035] hover:bg-[#FFF9F5] transition-colors whitespace-nowrap"
              >
                Use Demo
              </button>
            </div>
          </div>

          <p className="mt-6 text-center text-sm text-[#6D5B63]">
            Don’t have an account?{' '}
            <Link to="/signup" className="font-semibold text-[#9D436D] hover:underline">
              Create an account
            </Link>
            <span aria-hidden="true" className="mx-2 text-[#DFCFC5]">·</span>
            <Link to="/admin/login" className="font-medium text-[#3D3035] hover:underline">
              Admin login
            </Link>
          </p>

          {/* Forgot Password Dialog */}
          {showForgot && (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-[#32262B]/55 p-4 backdrop-blur-xs"
              role="dialog"
              aria-modal="true"
              aria-labelledby="forgot-title"
            >
              <div className="w-full max-w-md rounded-2xl border border-[#EBDDD4] bg-white p-6 shadow-2xl">
                <h2 id="forgot-title" className="font-display text-xl font-bold text-[#3D3035]">
                  Reset your password
                </h2>
                {resetSent ? (
                  <div className="mt-4">
                    <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" />
                      <div>
                        <p className="font-semibold">Demo reset logged for {resetEmail}</p>
                        <p className="mt-1 text-xs leading-relaxed">
                          Email delivery requires connecting a backend like Supabase Auth. For this demo, sign in with{' '}
                          <span className="font-mono font-semibold">{DEMO_CREDENTIALS.user.password}</span> or change your password inside Profile & Settings after logging in.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowForgot(false)}
                      className="mt-5 w-full rounded-lg bg-[#D989AC] px-4 py-2.5 text-sm font-semibold text-[#3D3035] hover:bg-[#E8A0BF] transition-colors"
                    >
                      Back to Login
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleForgotSubmit} noValidate className="mt-3 space-y-4">
                    <p className="text-sm text-[#6D5B63]">
                      Enter the email linked to your account to receive password recovery guidance.
                    </p>
                    <div>
                      <label htmlFor="reset-email" className="block text-sm font-medium text-[#3D3035]">
                        Email address
                      </label>
                      <input
                        id="reset-email"
                        type="email"
                        value={resetEmail}
                        onChange={(e) => setResetEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="mt-1.5 w-full rounded-lg border border-[#DFCFC5] bg-white px-3.5 py-2.5 text-sm text-[#3D3035] placeholder:text-[#9A8890] focus:outline-2 focus:outline-offset-0 focus:outline-[#D989AC]"
                      />
                      {resetError && <p className="mt-1 text-xs text-red-600">{resetError}</p>}
                    </div>
                    <div className="flex items-center justify-end gap-2.5 pt-1">
                      <button
                        type="button"
                        onClick={() => setShowForgot(false)}
                        className="rounded-lg border border-[#DFCFC5] bg-white px-4 py-2 text-sm font-medium text-[#53434A] hover:bg-[#FCF4EA]"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="rounded-lg bg-[#D989AC] px-4 py-2 text-sm font-semibold text-[#3D3035] hover:bg-[#E8A0BF] transition-colors"
                      >
                        Send Reset Link
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          )}
        </div>

        <p className="text-xs text-[#7A6870]">
          Demo data is saved locally in your browser via localStorage.
        </p>
      </div>

      {/* Right Architectural Panel */}
      <div className="relative hidden overflow-hidden bg-[#3D3035] lg:col-span-6 lg:block">
        <img
          src={APP_IMAGES.authPanel}
          alt="Modern navy steel and glass architectural staircase"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#32262B]/90 via-[#32262B]/40 to-transparent" />
        <div className="absolute bottom-10 left-10 right-10 text-white">
          <p className="font-display text-2xl font-bold leading-snug">
            Clear updates on every ticket, without endless follow-up emails.
          </p>
          <p className="mt-2 max-w-md text-sm text-[#F7E7CE]">
            Sign in to view your complaint history, check admin responses, and receive status notifications.
          </p>
        </div>
      </div>
    </div>
  );
}
