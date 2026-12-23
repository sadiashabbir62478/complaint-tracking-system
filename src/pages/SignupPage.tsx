import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Eye, EyeOff } from 'lucide-react';
import { Logo } from '../components/Logo';
import { CloseBackButton } from '../components/CloseBackButton';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { APP_IMAGES } from '../data/seedData';
import { validateEmail, validatePhone } from '../utils/formatters';

export function SignupPage() {
  const { signup } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setServerError('');

    const nextErrors: Record<string, string> = {};
    if (fullName.trim().length < 2) nextErrors.fullName = 'Please enter your full name.';
    if (!validateEmail(email)) nextErrors.email = 'Please enter a valid email address.';
    if (!validatePhone(phone)) nextErrors.phone = 'Please enter a valid phone number.';
    if (password.length < 8) {
      nextErrors.password = 'Password must be at least 8 characters long.';
    }
    if (password !== confirmPassword) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);
    window.setTimeout(() => {
      const result = signup({ fullName, email, phone, password });
      setIsSubmitting(false);
      if (!result.success) {
        setServerError(result.error || 'Could not create your account.');
        return;
      }
      showToast('Account created', 'Welcome to ResolveIt. Your dashboard is ready.');
      navigate('/dashboard', { replace: true });
    }, 250);
  };

  return (
    <div className="grid min-h-screen grid-cols-1 bg-white lg:grid-cols-12">
      <div className="flex flex-col justify-between px-6 py-8 sm:px-10 lg:col-span-6 lg:px-16">
        <div className="flex items-center justify-between">
          <Logo variant="dark" to="/" />
          <CloseBackButton fallbackTo="/" label="Close sign up and go back" />
        </div>

        <div className="mx-auto my-10 w-full max-w-md">
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#3D3035]">
            Create your account
          </h1>
          <p className="mt-2 text-sm text-[#6D5B63]">
            Register in seconds to submit complaints and track every resolution step.
          </p>

          {serverError && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3.5 text-sm text-red-800"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
              <span>{serverError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            <div>
              <label htmlFor="signup-name" className="block text-sm font-medium text-[#3D3035]">
                Full name
              </label>
              <input
                id="signup-name"
                type="text"
                autoComplete="name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Alex Morgan"
                className={`mt-1.5 w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[#3D3035] placeholder:text-[#9A8890] focus:outline-2 focus:outline-offset-0 focus:outline-[#D989AC] ${
                  errors.fullName ? 'border-red-400' : 'border-[#DFCFC5]'
                }`}
              />
              {errors.fullName && <p className="mt-1 text-xs text-red-600">{errors.fullName}</p>}
            </div>

            <div>
              <label htmlFor="signup-email" className="block text-sm font-medium text-[#3D3035]">
                Email address
              </label>
              <input
                id="signup-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="alex@example.com"
                className={`mt-1.5 w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[#3D3035] placeholder:text-[#9A8890] focus:outline-2 focus:outline-offset-0 focus:outline-[#D989AC] ${
                  errors.email ? 'border-red-400' : 'border-[#DFCFC5]'
                }`}
              />
              {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
            </div>

            <div>
              <label htmlFor="signup-phone" className="block text-sm font-medium text-[#3D3035]">
                Phone number
              </label>
              <input
                id="signup-phone"
                type="tel"
                autoComplete="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 (555) 234-5678"
                className={`mt-1.5 w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[#3D3035] placeholder:text-[#9A8890] focus:outline-2 focus:outline-offset-0 focus:outline-[#D989AC] ${
                  errors.phone ? 'border-red-400' : 'border-[#DFCFC5]'
                }`}
              />
              {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone}</p>}
            </div>

            <div>
              <label htmlFor="signup-password" className="block text-sm font-medium text-[#3D3035]">
                Password
              </label>
              <div className="relative mt-1.5">
                <input
                  id="signup-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 8 characters"
                  className={`w-full rounded-lg border bg-white py-2.5 pl-3.5 pr-11 text-sm text-[#3D3035] placeholder:text-[#9A8890] focus:outline-2 focus:outline-offset-0 focus:outline-[#D989AC] ${
                    errors.password ? 'border-red-400' : 'border-[#DFCFC5]'
                  }`}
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
              {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password}</p>}
            </div>

            <div>
              <label htmlFor="signup-confirm" className="block text-sm font-medium text-[#3D3035]">
                Confirm password
              </label>
              <input
                id="signup-confirm"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter your password"
                className={`mt-1.5 w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[#3D3035] placeholder:text-[#9A8890] focus:outline-2 focus:outline-offset-0 focus:outline-[#D989AC] ${
                  errors.confirmPassword ? 'border-red-400' : 'border-[#DFCFC5]'
                }`}
              />
              {errors.confirmPassword && (
                <p className="mt-1 text-xs text-red-600">{errors.confirmPassword}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-2 w-full rounded-lg bg-[#D989AC] px-4 py-2.5 text-sm font-semibold text-[#3D3035] hover:bg-[#E8A0BF] disabled:opacity-60 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D989AC]"
            >
              {isSubmitting ? 'Creating account…' : 'Create Account'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[#6D5B63]">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-[#9D436D] hover:underline">
              Sign in
            </Link>
          </p>
        </div>

        <p className="text-xs text-[#7A6870]">
          This demo persists accounts locally in your browser using localStorage.
        </p>
      </div>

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
            Structured support built around clarity and speed.
          </p>
          <p className="mt-2 max-w-md text-sm text-[#F7E7CE]">
            Create an account to file complaints with attachments, check progress by ticket ID, and receive timely admin responses.
          </p>
        </div>
      </div>
    </div>
  );
}
