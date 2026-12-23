import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { Logo } from '../components/Logo';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';

export function PublicLayout({ children }: { children: React.ReactNode }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { currentUser } = useAuth();
  const location = useLocation();
  const isHome = location.pathname === '/';

  const dashboardPath =
    currentUser?.role === UserRole.ADMIN ? '/admin/dashboard' : '/dashboard';

  const navLinks = [
    { label: 'Features', href: isHome ? '#features' : '/#features', isAnchor: true },
    { label: 'How It Works', href: isHome ? '#how-it-works' : '/#how-it-works', isAnchor: true },
    { label: 'Track Ticket', href: '/track-complaint', isAnchor: false },
    { label: 'Contact', href: isHome ? '#contact' : '/#contact', isAnchor: true },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#3D3035]">
      {/* Top Bar — 3 clean zones separated by gap-8 */}
      <header className="sticky top-0 z-40 border-b border-[#EBDDD4]/90 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Brand Wordmark */}
          <Logo variant="dark" to="/" />

          {/* Zone 2: Concise single-line navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#6D5B63]"
          >
            {navLinks.map((item) =>
              item.isAnchor ? (
                <a
                  key={item.label}
                  href={item.href}
                  className="hover:text-[#3D3035] transition-colors whitespace-nowrap shrink-0"
                >
                  {item.label}
                </a>
              ) : (
                <Link
                  key={item.label}
                  to={item.href}
                  className={`hover:text-[#3D3035] transition-colors whitespace-nowrap shrink-0 ${
                    location.pathname === item.href ? 'text-[#3D3035] font-semibold' : ''
                  }`}
                >
                  {item.label}
                </Link>
              )
            )}
          </nav>

          {/* Zone 3: Action zone */}
          <div className="hidden md:flex items-center gap-3 shrink-0">
            {currentUser ? (
              <Link
                to={dashboardPath}
                className="rounded-lg bg-[#D989AC] px-4 py-2 text-sm font-semibold text-[#3D3035] hover:bg-[#E8A0BF] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D989AC]"
              >
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-3 py-2 text-sm font-medium text-[#53434A] hover:text-[#3D3035] transition-colors whitespace-nowrap shrink-0"
                >
                  Log in
                </Link>
                <Link
                  to="/signup"
                  className="rounded-lg bg-[#D989AC] px-4 py-2 text-sm font-semibold text-[#3D3035] hover:bg-[#E8A0BF] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D989AC]"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#53434A] hover:bg-[#F7E7CE]/55 md:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D989AC]"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-[#EBDDD4] bg-white px-4 py-4 md:hidden">
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              {navLinks.map((item) =>
                item.isAnchor ? (
                  <a
                    key={item.label}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#53434A] hover:bg-[#FFF9F5] hover:text-[#3D3035]"
                  >
                    {item.label}
                  </a>
                ) : (
                  <Link
                    key={item.label}
                    to={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#53434A] hover:bg-[#FFF9F5] hover:text-[#3D3035]"
                  >
                    {item.label}
                  </Link>
                )
              )}
              <div className="mt-3 flex flex-col gap-2 border-t border-[#F1E6DF] pt-3">
                {currentUser ? (
                  <Link
                    to={dashboardPath}
                    onClick={() => setMobileMenuOpen(false)}
                    className="rounded-lg bg-[#D989AC] px-4 py-2.5 text-center text-sm font-semibold text-[#3D3035] hover:bg-[#E8A0BF]"
                  >
                    Go to Dashboard
                  </Link>
                ) : (
                  <>
                    <Link
                      to="/login"
                      onClick={() => setMobileMenuOpen(false)}
                      className="rounded-lg border border-[#EBDDD4] px-4 py-2.5 text-center text-sm font-medium text-[#53434A] hover:bg-[#FFF9F5]"
                    >
                      Log in
                    </Link>
                    <Link
                      to="/signup"
                      onClick={() => setMobileMenuOpen(false)}
                      className="rounded-lg bg-[#D989AC] px-4 py-2.5 text-center text-sm font-semibold text-[#3D3035] hover:bg-[#E8A0BF]"
                    >
                      Get Started
                    </Link>
                  </>
                )}
              </div>
            </nav>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      {/* Quiet Footer */}
      <footer className="border-t border-[#EBDDD4] bg-[#32262B] text-[#F7E7CE]/90">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
            <div className="md:col-span-2">
              <Logo variant="light" to="/" />
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#9A8890]">
                Customer complaint and support ticket management designed for clarity, transparent tracking, and faster resolutions.
              </p>
              <p className="mt-4 text-xs text-[#7A6870]">
                Demonstration version using browser localStorage.
              </p>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-white">Customer Portal</h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <Link to="/signup" className="text-[#9A8890] hover:text-white transition-colors">
                    Create Account
                  </Link>
                </li>
                <li>
                  <Link to="/login" className="text-[#9A8890] hover:text-white transition-colors">
                    Customer Login
                  </Link>
                </li>
                <li>
                  <Link to="/track-complaint" className="text-[#9A8890] hover:text-white transition-colors">
                    Track Complaint
                  </Link>
                </li>
                <li>
                  <Link to="/submit-complaint" className="text-[#9A8890] hover:text-white transition-colors">
                    Submit Complaint
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-white">Support & Admin</h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <Link to="/admin/login" className="text-[#9A8890] hover:text-white transition-colors">
                    Admin Portal Login
                  </Link>
                </li>
                <li>
                  <a href={isHome ? '#features' : '/#features'} className="text-[#9A8890] hover:text-white transition-colors">
                    Platform Features
                  </a>
                </li>
                <li>
                  <a href={isHome ? '#how-it-works' : '/#how-it-works'} className="text-[#9A8890] hover:text-white transition-colors">
                    How It Works
                  </a>
                </li>
                <li>
                  <a href={isHome ? '#contact' : '/#contact'} className="text-[#9A8890] hover:text-white transition-colors">
                    Contact Support
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-[#FFF9F5]/15 pt-8 text-xs text-[#9A8890] sm:flex-row sm:items-center">
            <p>© {new Date().getFullYear()} ResolveIt. All rights reserved.</p>
            <p>support@resolveit.demo · Mon–Fri, 9:00 AM–6:00 PM</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
