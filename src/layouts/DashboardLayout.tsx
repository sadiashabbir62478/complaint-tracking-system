import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Bell,
  ChevronDown,
  FilePlus2,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  Settings,
  ShieldCheck,
  Users,
  X,
  ClipboardList,
} from 'lucide-react';
import { Logo } from '../components/Logo';
import { Avatar } from '../components/Avatar';
import { useAuth } from '../context/AuthContext';
import { useTickets } from '../context/TicketContext';
import { useToast } from '../context/ToastContext';
import { UserRole } from '../types';
import { formatRelativeTime } from '../utils/formatters';

interface NavItem {
  label: string;
  to: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}

interface DashboardLayoutProps {
  title: string;
  breadcrumb?: string;
  role: UserRole;
  children: React.ReactNode;
}

export function DashboardLayout({
  title,
  breadcrumb,
  role,
  children,
}: DashboardLayoutProps) {
  const { currentUser, logout } = useAuth();
  const { getUserNotifications, getUnreadCount, markNotificationRead, complaints } = useTickets();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    }
    function handleEsc(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setNotifOpen(false);
        setProfileOpen(false);
        setSidebarOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  if (!currentUser) return null;

  const isAdmin = role === UserRole.ADMIN;
  const userNotifs = getUserNotifications(currentUser.id);
  const unreadCount = isAdmin
    ? complaints.filter((c) => c.status === 'Pending').length
    : getUnreadCount(currentUser.id);

  const userNavItems: NavItem[] = [
    { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
    { label: 'Submit Complaint', to: '/submit-complaint', icon: FilePlus2 },
    { label: 'My Complaints', to: '/complaints', icon: FolderKanban },
    { label: 'Track Complaint', to: '/track-complaint', icon: Search },
    {
      label: 'Notifications',
      to: '/notifications',
      icon: Bell,
      badge: getUnreadCount(currentUser.id) || undefined,
    },
    { label: 'Profile & Settings', to: '/profile', icon: Settings },
  ];

  const adminNavItems: NavItem[] = [
    { label: 'Admin Dashboard', to: '/admin/dashboard', icon: LayoutDashboard },
    {
      label: 'Manage Complaints',
      to: '/admin/complaints',
      icon: ClipboardList,
      badge: complaints.filter((c) => c.status === 'Pending').length || undefined,
    },
    { label: 'Manage Users', to: '/admin/users', icon: Users },
    { label: 'Track Complaint', to: '/track-complaint', icon: Search },
  ];

  const navItems = isAdmin ? adminNavItems : userNavItems;

  const handleLogout = () => {
    logout();
    showToast('Signed out', 'You have been securely logged out of your session.', 'info');
    navigate(isAdmin ? '/admin/login' : '/login');
  };

  const pendingComplaints = complaints.filter((c) => c.status === 'Pending').slice(0, 4);

  const renderSidebarContent = (isMobile = false) => (
    <div className="flex h-full flex-col bg-[#49383F] text-white">
      <div className="flex h-16 items-center justify-between px-5 border-b border-white/10">
        <Logo variant="light" to={isAdmin ? '/admin/dashboard' : '/dashboard'} />
        {isMobile && (
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="rounded-lg p-1.5 text-[#F7E7CE]/90 hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      <div className="px-4 pt-5 pb-2">
        <p className="px-3 text-xs font-medium text-[#F7E7CE]/75">
          {isAdmin ? 'Administration' : 'Customer Portal'}
        </p>
      </div>

      <nav aria-label={isAdmin ? 'Admin navigation' : 'User navigation'} className="flex-1 space-y-1 px-3 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-[#8B6478] text-white shadow-xs'
                    : 'text-[#F7E7CE]/90 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </span>
              {typeof item.badge === 'number' && item.badge > 0 && (
                <span className="ml-2 inline-flex min-w-[20px] items-center justify-center rounded-md bg-[#D989AC] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#3D3035] tabular-nums">
                  {item.badge}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-4 space-y-2">
        <div className="flex items-center gap-3 rounded-lg px-2 py-2">
          <Avatar name={currentUser.fullName} src={currentUser.avatarUrl} size="sm" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-white">{currentUser.fullName}</p>
            <p className="truncate text-xs text-[#9A8890]">
              {isAdmin ? 'Administrator' : 'Customer'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-[#F7E7CE]/90 hover:bg-white/10 hover:text-white transition-colors"
        >
          <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Sign out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#FFF9F5] text-[#3D3035]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64">
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-[#32262B]/60 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <aside className="fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] shadow-2xl">
            {renderSidebarContent(true)}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-[#EBDDD4] bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation sidebar"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[#6D5B63] hover:bg-[#F7E7CE]/55 lg:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D989AC]"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              {breadcrumb && (
                <p className="truncate text-xs text-[#7A6870]">{breadcrumb}</p>
              )}
              <h1 className="truncate font-display text-lg font-bold tracking-tight text-[#3D3035]">
                {title}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Notifications Bell */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((v) => !v);
                  setProfileOpen(false);
                }}
                aria-label={isAdmin ? 'View pending complaints' : 'View notifications'}
                aria-expanded={notifOpen}
                className="relative inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#6D5B63] hover:bg-[#F7E7CE]/55 hover:text-[#3D3035] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D989AC]"
              >
                <Bell className="h-5 w-5" aria-hidden="true" />
                {unreadCount > 0 && (
                  <span className="absolute right-1.5 top-1.5 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#D989AC] px-1 font-mono text-[10px] font-semibold text-[#3D3035] tabular-nums">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-xl border border-[#EBDDD4] bg-white shadow-xl z-40">
                  <div className="flex items-center justify-between border-b border-[#F1E6DF] px-4 py-3">
                    <p className="text-sm font-semibold text-[#3D3035]">
                      {isAdmin ? 'Pending Review Queue' : 'Notifications'}
                    </p>
                    <div className="flex items-center gap-2">
                      <Link
                        to={isAdmin ? '/admin/complaints' : '/notifications'}
                        onClick={() => setNotifOpen(false)}
                        className="text-xs font-medium text-[#9D436D] hover:underline"
                      >
                        View all
                      </Link>
                      <button
                        type="button"
                        onClick={() => setNotifOpen(false)}
                        aria-label="Close notifications"
                        className="rounded-md p-1 text-[#9A8890] hover:bg-[#F7E7CE]/55 hover:text-[#53434A] transition-colors"
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                  <div className="max-h-80 divide-y divide-[#F1E6DF] overflow-y-auto">
                    {isAdmin ? (
                      pendingComplaints.length === 0 ? (
                        <p className="px-4 py-6 text-center text-xs text-[#7A6870]">
                          No complaints currently pending review.
                        </p>
                      ) : (
                        pendingComplaints.map((c) => (
                          <Link
                            key={c.id}
                            to={`/admin/complaints?ticket=${c.ticketId}`}
                            onClick={() => setNotifOpen(false)}
                            className="block px-4 py-3 hover:bg-[#FFF9F5] transition-colors"
                          >
                            <p className="text-xs font-mono font-medium text-[#9D436D]">
                              {c.ticketId} · {c.priority}
                            </p>
                            <p className="mt-0.5 truncate text-sm font-medium text-[#3D3035]">
                              {c.title}
                            </p>
                            <p className="mt-0.5 text-xs text-[#7A6870]">
                              {c.userName} · {formatRelativeTime(c.createdAt)}
                            </p>
                          </Link>
                        ))
                      )
                    ) : userNotifs.length === 0 ? (
                      <p className="px-4 py-6 text-center text-xs text-[#7A6870]">
                        You are all caught up. No notifications yet.
                      </p>
                    ) : (
                      userNotifs.slice(0, 5).map((ntf) => (
                        <Link
                          key={ntf.id}
                          to={`/complaints/${ntf.complaintId}`}
                          onClick={() => {
                            if (!ntf.read) markNotificationRead(ntf.id);
                            setNotifOpen(false);
                          }}
                          className={`block px-4 py-3 hover:bg-[#FFF9F5] transition-colors ${
                            ntf.read ? 'bg-white' : 'bg-[#F7E7CE]/45'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-sm font-medium text-[#3D3035]">{ntf.title}</p>
                            {!ntf.read && (
                              <span className="mt-1 shrink-0 text-[11px] font-medium text-[#9D436D]">
                                New
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 line-clamp-2 text-xs text-[#6D5B63]">
                            {ntf.message}
                          </p>
                          <p className="mt-1 text-[11px] text-[#7A6870]">
                            {formatRelativeTime(ntf.createdAt)}
                          </p>
                        </Link>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Dropdown */}
            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((v) => !v);
                  setNotifOpen(false);
                }}
                aria-label="Open profile menu"
                aria-expanded={profileOpen}
                className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 hover:bg-[#F7E7CE]/55 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D989AC]"
              >
                <Avatar name={currentUser.fullName} src={currentUser.avatarUrl} size="sm" />
                <span className="hidden sm:block max-w-[140px] truncate text-sm font-medium text-[#3D3035]">
                  {currentUser.fullName}
                </span>
                <ChevronDown className="hidden sm:block h-4 w-4 text-[#9A8890]" aria-hidden="true" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-xl border border-[#EBDDD4] bg-white py-1.5 shadow-xl z-40">
                  <div className="border-b border-[#F1E6DF] px-4 py-2.5">
                    <p className="truncate text-sm font-semibold text-[#3D3035]">
                      {currentUser.fullName}
                    </p>
                    <p className="truncate text-xs text-[#7A6870]">{currentUser.email}</p>
                  </div>
                  {isAdmin ? (
                    <>
                      <Link
                        to="/admin/dashboard"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-sm text-[#53434A] hover:bg-[#FFF9F5]"
                      >
                        <ShieldCheck className="h-4 w-4 text-[#9A8890]" />
                        <span>Admin Dashboard</span>
                      </Link>
                      <Link
                        to="/admin/users"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-sm text-[#53434A] hover:bg-[#FFF9F5]"
                      >
                        <Users className="h-4 w-4 text-[#9A8890]" />
                        <span>Manage Users</span>
                      </Link>
                    </>
                  ) : (
                    <>
                      <Link
                        to="/profile"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-sm text-[#53434A] hover:bg-[#FFF9F5]"
                      >
                        <Settings className="h-4 w-4 text-[#9A8890]" />
                        <span>Profile & Settings</span>
                      </Link>
                      <Link
                        to="/notifications"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-sm text-[#53434A] hover:bg-[#FFF9F5]"
                      >
                        <Bell className="h-4 w-4 text-[#9A8890]" />
                        <span>Notifications</span>
                      </Link>
                    </>
                  )}
                  <Link
                    to="/"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-sm text-[#53434A] hover:bg-[#FFF9F5]"
                  >
                    <LayoutDashboard className="h-4 w-4 text-[#9A8890]" />
                    <span>Public Home</span>
                  </Link>
                  <div className="my-1 border-t border-[#F1E6DF]" />
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2.5 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Sign out</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Viewport */}
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
