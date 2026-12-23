import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Mail, Phone, Search, Users, X } from 'lucide-react';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { Avatar } from '../components/Avatar';
import { EmptyState } from '../components/EmptyState';
import { StatusIndicator } from '../components/StatusIndicator';
import { useAuth } from '../context/AuthContext';
import { useTickets } from '../context/TicketContext';
import { ComplaintStatus, User, UserRole } from '../types';
import { formatDate } from '../utils/formatters';

export function AdminUsersPage() {
  const { users } = useAuth();
  const { complaints } = useTickets();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  const customerUsers = useMemo(
    () =>
      users
        .filter((u) => u.role === UserRole.USER)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [users]
  );

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return customerUsers;
    return customerUsers.filter(
      (u) =>
        u.fullName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.phone.toLowerCase().includes(q)
    );
  }, [customerUsers, searchQuery]);

  const getUserTicketStats = (userId: string) => {
    const userTickets = complaints.filter((c) => c.userId === userId);
    return {
      tickets: userTickets,
      total: userTickets.length,
      open: userTickets.filter((c) => c.status !== ComplaintStatus.RESOLVED).length,
      resolved: userTickets.filter((c) => c.status === ComplaintStatus.RESOLVED).length,
    };
  };

  const selectedStats = selectedUser ? getUserTicketStats(selectedUser.id) : null;

  return (
    <DashboardLayout
      title="Manage Users"
      breadcrumb="Administration / Manage Users"
      role={UserRole.ADMIN}
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <p className="text-sm text-[#6D5B63]">
          Showing{' '}
          <span className="font-semibold text-[#3D3035] tabular-nums">{filtered.length}</span> of{' '}
          <span className="font-semibold text-[#3D3035] tabular-nums">{customerUsers.length}</span>{' '}
          registered {customerUsers.length === 1 ? 'customer' : 'customers'}.
        </p>

        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9A8890]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search name, email, or phone…"
            aria-label="Search registered users"
            className="w-full rounded-lg border border-[#DFCFC5] bg-white py-2 pl-9 pr-3 text-sm text-[#3D3035] placeholder:text-[#9A8890] focus:outline-2 focus:outline-offset-0 focus:outline-[#D989AC] sm:w-72"
          />
        </div>
      </div>

      <div className="mt-5">
        {filtered.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No users match your search"
            description="Try searching with a different name, email address, or phone number."
            action={
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="rounded-lg border border-[#DFCFC5] bg-white px-4 py-2 text-sm font-semibold text-[#3D3035] hover:bg-[#FFF9F5]"
              >
                Clear search
              </button>
            }
          />
        ) : (
          <div className="overflow-hidden rounded-xl border border-[#EBDDD4] bg-white">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] border-collapse text-left text-sm">
                <thead className="border-b border-[#EBDDD4] bg-[#FFF9F5] text-xs font-semibold text-[#6D5B63]">
                  <tr>
                    <th className="px-5 py-3">Customer</th>
                    <th className="px-5 py-3">Phone</th>
                    <th className="px-5 py-3">Joined</th>
                    <th className="px-5 py-3 text-right">Total Tickets</th>
                    <th className="px-5 py-3 text-right">Open</th>
                    <th className="px-5 py-3 text-right">Resolved</th>
                    <th className="px-5 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1E6DF]">
                  {filtered.map((user) => {
                    const stats = getUserTicketStats(user.id);
                    return (
                      <tr key={user.id} className="hover:bg-[#FCF4EA]/70 transition-colors">
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <Avatar name={user.fullName} src={user.avatarUrl} size="sm" />
                            <div className="min-w-0">
                              <p className="truncate font-medium text-[#3D3035]">
                                {user.fullName}
                              </p>
                              <p className="truncate text-xs text-[#7A6870]">{user.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3.5 font-mono text-xs text-[#6D5B63] tabular-nums whitespace-nowrap">
                          {user.phone}
                        </td>
                        <td className="px-5 py-3.5 font-mono text-xs text-[#7A6870] tabular-nums whitespace-nowrap">
                          {formatDate(user.createdAt)}
                        </td>
                        <td className="px-5 py-3.5 text-right font-mono text-sm font-semibold text-[#3D3035] tabular-nums">
                          {stats.total}
                        </td>
                        <td className="px-5 py-3.5 text-right font-mono text-sm text-amber-700 tabular-nums">
                          {stats.open}
                        </td>
                        <td className="px-5 py-3.5 text-right font-mono text-sm text-emerald-700 tabular-nums">
                          {stats.resolved}
                        </td>
                        <td className="px-5 py-3.5 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => setSelectedUser(user)}
                            className="inline-flex items-center rounded-lg border border-[#DFCFC5] bg-white px-3 py-1.5 text-xs font-semibold text-[#3D3035] hover:bg-[#FFF9F5] transition-colors"
                          >
                            View Details
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* User Details Slide-over */}
      {selectedUser && selectedStats && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="user-drawer-title"
        >
          <div
            className="fixed inset-0 bg-[#32262B]/50 backdrop-blur-xs"
            onClick={() => setSelectedUser(null)}
            aria-hidden="true"
          />
          <div className="relative z-10 flex h-full w-full max-w-lg flex-col bg-white shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-[#EBDDD4] px-6 py-5">
              <div className="flex items-center gap-3.5">
                <Avatar name={selectedUser.fullName} src={selectedUser.avatarUrl} size="md" />
                <div>
                  <h2
                    id="user-drawer-title"
                    className="font-display text-lg font-bold text-[#3D3035]"
                  >
                    {selectedUser.fullName}
                  </h2>
                  <p className="text-xs text-[#7A6870]">
                    Registered {formatDate(selectedUser.createdAt)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                aria-label="Close user details"
                className="rounded-lg p-2 text-[#7A6870] hover:bg-[#F7E7CE]/55 hover:text-[#3D3035]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
              <div className="space-y-3 rounded-xl border border-[#EBDDD4] bg-[#FFF9F5] p-4 text-sm">
                <div className="flex items-center gap-2.5 text-[#53434A]">
                  <Mail className="h-4 w-4 shrink-0 text-[#9A8890]" aria-hidden="true" />
                  <span>{selectedUser.email}</span>
                </div>
                <div className="flex items-center gap-2.5 text-[#53434A]">
                  <Phone className="h-4 w-4 shrink-0 text-[#9A8890]" aria-hidden="true" />
                  <span className="font-mono text-xs tabular-nums">{selectedUser.phone}</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="rounded-xl border border-[#EBDDD4] bg-white p-3.5">
                  <p className="font-display text-2xl font-bold text-[#3D3035] tabular-nums">
                    {selectedStats.total}
                  </p>
                  <p className="mt-0.5 text-xs text-[#7A6870]">Total</p>
                </div>
                <div className="rounded-xl border border-[#EBDDD4] bg-white p-3.5">
                  <p className="font-display text-2xl font-bold text-amber-700 tabular-nums">
                    {selectedStats.open}
                  </p>
                  <p className="mt-0.5 text-xs text-[#7A6870]">Open</p>
                </div>
                <div className="rounded-xl border border-[#EBDDD4] bg-white p-3.5">
                  <p className="font-display text-2xl font-bold text-emerald-700 tabular-nums">
                    {selectedStats.resolved}
                  </p>
                  <p className="mt-0.5 text-xs text-[#7A6870]">Resolved</p>
                </div>
              </div>

              <div>
                <h3 className="font-display text-sm font-bold text-[#3D3035]">
                  Complaint history
                </h3>
                {selectedStats.tickets.length === 0 ? (
                  <p className="mt-3 text-sm text-[#7A6870]">
                    This customer has not submitted any complaints yet.
                  </p>
                ) : (
                  <ul className="mt-3 divide-y divide-[#EBDDD4] overflow-hidden rounded-xl border border-[#EBDDD4]">
                    {selectedStats.tickets.map((t) => (
                      <li key={t.id} className="bg-white p-4 hover:bg-[#FFF9F5] transition-colors">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="font-mono text-xs font-semibold text-[#9D436D] tabular-nums">
                              {t.ticketId}
                            </p>
                            <p className="mt-0.5 truncate text-sm font-medium text-[#3D3035]">
                              {t.title}
                            </p>
                            <p className="mt-1 text-xs text-[#7A6870]">
                              {t.category} · {formatDate(t.createdAt)}
                            </p>
                          </div>
                          <StatusIndicator status={t.status} />
                        </div>
                        <div className="mt-3">
                          <Link
                            to={`/admin/complaints?ticket=${t.ticketId}`}
                            onClick={() => setSelectedUser(null)}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#3D3035] hover:text-[#9D436D] hover:underline"
                          >
                            <span>Manage ticket</span>
                            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </Link>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
