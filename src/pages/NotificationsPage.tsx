import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, Check, CheckCheck, MessageSquareText, RefreshCw, Send } from 'lucide-react';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { EmptyState } from '../components/EmptyState';
import { useAuth } from '../context/AuthContext';
import { useTickets } from '../context/TicketContext';
import { useToast } from '../context/ToastContext';
import { UserRole } from '../types';
import { formatRelativeTime } from '../utils/formatters';

export function NotificationsPage() {
  const { currentUser } = useAuth();
  const { getUserNotifications, markNotificationRead, markAllNotificationsRead } = useTickets();
  const { showToast } = useToast();

  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  const allNotifications = useMemo(
    () => (currentUser ? getUserNotifications(currentUser.id) : []),
    [currentUser, getUserNotifications]
  );

  const unreadCount = allNotifications.filter((n) => !n.read).length;

  const visible = useMemo(
    () => (filter === 'unread' ? allNotifications.filter((n) => !n.read) : allNotifications),
    [allNotifications, filter]
  );

  if (!currentUser) return null;

  const handleMarkAll = () => {
    markAllNotificationsRead(currentUser.id);
    showToast('All caught up', 'All notifications have been marked as read.');
  };

  return (
    <DashboardLayout
      title="Notifications"
      breadcrumb="Customer Portal / Notifications"
      role={UserRole.USER}
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div
          role="tablist"
          aria-label="Filter notifications"
          className="inline-flex w-fit items-center gap-1 rounded-lg bg-[#F7E7CE]/65 p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={filter === 'all'}
            onClick={() => setFilter('all')}
            className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              filter === 'all'
                ? 'bg-white text-[#3D3035] shadow-xs'
                : 'text-[#6D5B63] hover:text-[#3D3035]'
            }`}
          >
            All ({allNotifications.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={filter === 'unread'}
            onClick={() => setFilter('unread')}
            className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              filter === 'unread'
                ? 'bg-white text-[#3D3035] shadow-xs'
                : 'text-[#6D5B63] hover:text-[#3D3035]'
            }`}
          >
            Unread ({unreadCount})
          </button>
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            onClick={handleMarkAll}
            className="inline-flex w-fit items-center gap-2 rounded-lg border border-[#DFCFC5] bg-white px-4 py-2 text-xs font-semibold text-[#3D3035] hover:bg-[#FFF9F5] transition-colors"
          >
            <CheckCheck className="h-4 w-4" aria-hidden="true" />
            <span>Mark all as read</span>
          </button>
        )}
      </div>

      <div className="mt-5">
        {visible.length === 0 ? (
          <EmptyState
            icon={Bell}
            title={filter === 'unread' ? 'No unread notifications' : 'No notifications yet'}
            description={
              filter === 'unread'
                ? 'You have read all updates regarding your submitted complaints.'
                : 'Updates about status changes and admin responses will appear here automatically.'
            }
            action={
              filter === 'unread' && allNotifications.length > 0 ? (
                <button
                  type="button"
                  onClick={() => setFilter('all')}
                  className="rounded-lg border border-[#DFCFC5] bg-white px-4 py-2 text-sm font-semibold text-[#3D3035] hover:bg-[#FFF9F5]"
                >
                  Show all notifications
                </button>
              ) : undefined
            }
          />
        ) : (
          <ul className="divide-y divide-[#EBDDD4] overflow-hidden rounded-2xl border border-[#EBDDD4] bg-white">
            {visible.map((ntf) => {
              const Icon =
                ntf.type === 'admin_response'
                  ? MessageSquareText
                  : ntf.type === 'status_change'
                    ? RefreshCw
                    : Send;

              return (
                <li
                  key={ntf.id}
                  className={`flex flex-col gap-4 p-5 transition-colors sm:flex-row sm:items-start sm:justify-between ${
                    ntf.read ? 'bg-white' : 'bg-[#F7E7CE]/45'
                  }`}
                >
                  <div className="flex items-start gap-4 min-w-0">
                    <div
                      className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border ${
                        ntf.read
                          ? 'border-[#EBDDD4] bg-[#FFF9F5] text-[#7A6870]'
                          : 'border-[#E8A0BF]/55 bg-white text-[#9D436D]'
                      }`}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
                        <p className="text-sm font-semibold text-[#3D3035]">{ntf.title}</p>
                        {!ntf.read && (
                          <span className="text-xs font-semibold text-[#9D436D]">Unread</span>
                        )}
                      </div>
                      <p className="mt-1 text-sm leading-relaxed text-[#6D5B63]">{ntf.message}</p>
                      <p className="mt-2 flex flex-wrap items-center gap-2 text-xs text-[#7A6870]">
                        <span className="font-mono font-medium text-[#53434A]">{ntf.ticketId}</span>
                        <span aria-hidden="true">·</span>
                        <span>{formatRelativeTime(ntf.createdAt)}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2 sm:pl-4">
                    {!ntf.read && (
                      <button
                        type="button"
                        onClick={() => markNotificationRead(ntf.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#DFCFC5] bg-white px-3 py-1.5 text-xs font-semibold text-[#53434A] hover:bg-[#FFF9F5] transition-colors whitespace-nowrap"
                      >
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Mark read</span>
                      </button>
                    )}
                    <Link
                      to={`/complaints/${ntf.complaintId}`}
                      onClick={() => {
                        if (!ntf.read) markNotificationRead(ntf.id);
                      }}
                      className="rounded-lg bg-[#D989AC] px-3 py-1.5 text-xs font-semibold text-[#3D3035] hover:bg-[#E8A0BF] transition-colors whitespace-nowrap"
                    >
                      View ticket
                    </Link>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </DashboardLayout>
  );
}
