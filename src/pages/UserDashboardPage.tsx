import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  CheckCircle2,
  Clock,
  FilePlus2,
  FolderKanban,
  RefreshCw,
} from 'lucide-react';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { StatCard } from '../components/StatCard';
import { PriorityIndicator, StatusIndicator } from '../components/StatusIndicator';
import { EmptyState } from '../components/EmptyState';
import { useAuth } from '../context/AuthContext';
import { useTickets } from '../context/TicketContext';
import { ComplaintStatus, UserRole } from '../types';
import { formatDate, formatRelativeTime } from '../utils/formatters';

export function UserDashboardPage() {
  const { currentUser } = useAuth();
  const { getUserComplaints, getUnreadCount } = useTickets();

  if (!currentUser) return null;

  const userComplaints = getUserComplaints(currentUser.id);
  const total = userComplaints.length;
  const pending = userComplaints.filter((c) => c.status === ComplaintStatus.PENDING).length;
  const inProgress = userComplaints.filter((c) => c.status === ComplaintStatus.IN_PROGRESS).length;
  const resolved = userComplaints.filter((c) => c.status === ComplaintStatus.RESOLVED).length;
  const unreadNotifs = getUnreadCount(currentUser.id);

  const recentComplaints = userComplaints.slice(0, 5);
  const recentActivity = userComplaints
    .flatMap((c) =>
      c.timeline.map((evt) => ({
        ...evt,
        complaintId: c.id,
        ticketId: c.ticketId,
      }))
    )
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 5);
  const firstName = currentUser.fullName.split(' ')[0];

  return (
    <DashboardLayout
      title="Dashboard"
      breadcrumb={`Customer Portal / Overview`}
      role={UserRole.USER}
    >
      {/* Welcome Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#EBDDD4] bg-white p-6 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-[#3D3035]">
            Welcome back, {firstName}
          </h2>
          <p className="mt-1 text-sm text-[#6D5B63]">
            Track your active complaints, read support responses, or submit a new request below.
          </p>
        </div>
        <Link
          to="/submit-complaint"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[#D989AC] px-5 py-2.5 text-sm font-semibold text-[#3D3035] hover:bg-[#E8A0BF] transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D989AC]"
        >
          <FilePlus2 className="h-4 w-4" aria-hidden="true" />
          <span>Submit Complaint</span>
        </Link>
      </div>

      {/* KPI Strip */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Complaints"
          value={total}
          caption="All tickets submitted by you"
          icon={FolderKanban}
          tone="navy"
        />
        <StatCard
          label="Pending"
          value={pending}
          caption="Awaiting initial review"
          icon={Clock}
          tone="amber"
        />
        <StatCard
          label="In Progress"
          value={inProgress}
          caption="Being handled by support"
          icon={RefreshCw}
          tone="sky"
        />
        <StatCard
          label="Resolved"
          value={resolved}
          caption="Completed with response"
          icon={CheckCircle2}
          tone="emerald"
        />
      </div>

      {/* Unread notification hint */}
      {unreadNotifs > 0 && (
        <div className="mt-6 flex flex-col justify-between gap-3 rounded-xl border border-[#E8A0BF]/55 bg-[#F7E7CE]/45 px-5 py-3.5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3 text-sm text-[#3D3035]">
            <Bell className="h-4 w-4 shrink-0 text-[#9D436D]" aria-hidden="true" />
            <span>
              You have{' '}
              <strong className="font-semibold tabular-nums">{unreadNotifs}</strong> unread{' '}
              {unreadNotifs === 1 ? 'notification' : 'notifications'} regarding your tickets.
            </span>
          </div>
          <Link
            to="/notifications"
            className="inline-flex items-center gap-1 text-sm font-semibold text-[#9D436D] hover:underline whitespace-nowrap"
          >
            <span>Open notifications</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      )}

      {/* Recent Complaints Table + Recent Activity */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="lg:col-span-8">
          <div className="flex items-center justify-between gap-4">
            <h3 className="font-display text-lg font-bold text-[#3D3035]">Recent complaints</h3>
            <Link
              to="/complaints"
              className="inline-flex items-center gap-1 text-sm font-medium text-[#9D436D] hover:underline whitespace-nowrap"
            >
              <span>View all</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-4">
            {recentComplaints.length === 0 ? (
              <EmptyState
                icon={FolderKanban}
                title="No complaints submitted yet"
                description="Whenever you run into an issue with billing, service, or your account, submit a complaint here to get a unique ticket ID and track its resolution."
                action={
                  <Link
                    to="/submit-complaint"
                    className="inline-flex items-center gap-2 rounded-lg bg-[#D989AC] px-4 py-2 text-sm font-semibold text-[#3D3035] hover:bg-[#E8A0BF]"
                  >
                    <FilePlus2 className="h-4 w-4" aria-hidden="true" />
                    <span>Submit your first complaint</span>
                  </Link>
                }
              />
            ) : (
              <div className="overflow-hidden rounded-xl border border-[#EBDDD4] bg-white">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                    <thead className="border-b border-[#EBDDD4] bg-[#FFF9F5] text-xs font-semibold text-[#6D5B63]">
                      <tr>
                        <th className="px-4 py-3">Ticket ID</th>
                        <th className="px-4 py-3">Complaint</th>
                        <th className="px-4 py-3">Priority</th>
                        <th className="px-4 py-3">Submitted</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F1E6DF]">
                      {recentComplaints.map((c) => (
                        <tr key={c.id} className="hover:bg-[#FCF4EA]/70 transition-colors">
                          <td className="px-4 py-3.5 font-mono text-xs font-medium text-[#9D436D] tabular-nums whitespace-nowrap">
                            {c.ticketId}
                          </td>
                          <td className="px-4 py-3.5 max-w-[220px]">
                            <p className="truncate font-medium text-[#3D3035]">{c.title}</p>
                            <p className="truncate text-xs text-[#7A6870]">{c.category}</p>
                          </td>
                          <td className="px-4 py-3.5">
                            <PriorityIndicator priority={c.priority} />
                          </td>
                          <td className="px-4 py-3.5 font-mono text-xs text-[#7A6870] tabular-nums whitespace-nowrap">
                            {formatDate(c.createdAt)}
                          </td>
                          <td className="px-4 py-3.5">
                            <StatusIndicator status={c.status} />
                          </td>
                          <td className="px-4 py-3.5 text-right whitespace-nowrap">
                            <Link
                              to={`/complaints/${c.id}`}
                              className="text-sm font-medium text-[#3D3035] hover:text-[#9D436D] hover:underline"
                            >
                              View details
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </section>

        <section className="lg:col-span-4">
          <div className="flex items-center justify-between gap-4">
            <h3 className="font-display text-lg font-bold text-[#3D3035]">Recent activity</h3>
            <Link
              to="/notifications"
              className="text-sm font-medium text-[#9D436D] hover:underline whitespace-nowrap"
            >
              Notifications
            </Link>
          </div>
          <div className="mt-4 rounded-xl border border-[#EBDDD4] bg-white p-5">
            {recentActivity.length === 0 ? (
              <p className="py-6 text-center text-sm text-[#7A6870]">
                Activity updates will appear here once you submit a complaint.
              </p>
            ) : (
              <ul className="divide-y divide-[#F1E6DF]">
                {recentActivity.map((evt) => (
                  <li key={evt.id} className="py-3 first:pt-0 last:pb-0">
                    <div className="flex items-baseline justify-between gap-2">
                      <Link
                        to={`/complaints/${evt.complaintId}`}
                        className="font-mono text-xs font-semibold text-[#9D436D] hover:underline"
                      >
                        {evt.ticketId}
                      </Link>
                      <span className="text-[11px] text-[#7A6870] whitespace-nowrap">
                        {formatRelativeTime(evt.timestamp)}
                      </span>
                    </div>
                    <p className="mt-0.5 text-sm font-medium text-[#3D3035]">{evt.title}</p>
                    <p className="mt-0.5 line-clamp-2 text-xs text-[#6D5B63]">{evt.note}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}
