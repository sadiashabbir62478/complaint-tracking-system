import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Clock,
  RefreshCw,
  Users,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { StatCard } from '../components/StatCard';
import { PriorityIndicator, StatusIndicator } from '../components/StatusIndicator';
import { useAuth } from '../context/AuthContext';
import { useTickets } from '../context/TicketContext';
import {
  ComplaintCategory,
  ComplaintStatus,
  UserRole,
} from '../types';
import { formatDate, formatRelativeTime } from '../utils/formatters';

const STATUS_COLORS: Record<ComplaintStatus, string> = {
  [ComplaintStatus.PENDING]: '#C99152',
  [ComplaintStatus.IN_PROGRESS]: '#D989AC',
  [ComplaintStatus.RESOLVED]: '#5B9A82',
};

export function AdminDashboardPage() {
  const { users } = useAuth();
  const { complaints } = useTickets();

  const totalUsers = users.filter((u) => u.role === UserRole.USER).length;
  const totalComplaints = complaints.length;
  const pendingCount = complaints.filter((c) => c.status === ComplaintStatus.PENDING).length;
  const inProgressCount = complaints.filter((c) => c.status === ComplaintStatus.IN_PROGRESS).length;
  const resolvedCount = complaints.filter((c) => c.status === ComplaintStatus.RESOLVED).length;

  const categoryData = useMemo(() => {
    return Object.values(ComplaintCategory).map((category) => ({
      name: category.replace(' Issue', ''),
      fullName: category,
      count: complaints.filter((c) => c.category === category).length,
    }));
  }, [complaints]);

  const statusData = useMemo(
    () =>
      [
        { name: ComplaintStatus.PENDING, value: pendingCount },
        { name: ComplaintStatus.IN_PROGRESS, value: inProgressCount },
        { name: ComplaintStatus.RESOLVED, value: resolvedCount },
      ].filter((d) => d.value > 0),
    [pendingCount, inProgressCount, resolvedCount]
  );

  const recentActivity = useMemo(() => {
    const events = complaints.flatMap((c) =>
      c.timeline.map((evt) => ({
        ...evt,
        ticketId: c.ticketId,
        complaintTitle: c.title,
      }))
    );
    return events
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 6);
  }, [complaints]);

  const recentComplaints = useMemo(
    () =>
      [...complaints]
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 6),
    [complaints]
  );

  return (
    <DashboardLayout
      title="Admin Dashboard"
      breadcrumb="Administration / Overview"
      role={UserRole.ADMIN}
    >
      {/* Admin Quick Links */}
      <div className="mb-6 flex flex-col justify-between gap-4 rounded-2xl border border-[#EBDDD4] bg-white p-5 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-lg font-bold text-[#3D3035]">
            Support operations overview
          </h2>
          <p className="mt-0.5 text-sm text-[#6D5B63]">
            Monitor ticket volume, triage pending cases, and manage customer accounts.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <Link
            to="/admin/complaints"
            className="inline-flex items-center gap-2 rounded-lg bg-[#D989AC] px-4 py-2 text-sm font-semibold text-[#3D3035] hover:bg-[#E8A0BF] transition-colors whitespace-nowrap"
          >
            <ClipboardList className="h-4 w-4" aria-hidden="true" />
            <span>Manage Complaints</span>
          </Link>
          <Link
            to="/admin/users"
            className="inline-flex items-center gap-2 rounded-lg border border-[#DFCFC5] bg-white px-4 py-2 text-sm font-semibold text-[#3D3035] hover:bg-[#FCF4EA] transition-colors whitespace-nowrap"
          >
            <Users className="h-4 w-4" aria-hidden="true" />
            <span>Manage Users</span>
          </Link>
        </div>
      </div>

      {/* 5-card KPI overview */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard
          label="Total Users"
          value={totalUsers}
          caption="Registered customers"
          icon={Users}
          tone="slate"
        />
        <StatCard
          label="Total Complaints"
          value={totalComplaints}
          caption="All submitted tickets"
          icon={ClipboardList}
          tone="navy"
        />
        <StatCard
          label="Pending"
          value={pendingCount}
          caption="Needs triage"
          icon={Clock}
          tone="amber"
        />
        <StatCard
          label="In Progress"
          value={inProgressCount}
          caption="Active investigations"
          icon={RefreshCw}
          tone="sky"
        />
        <StatCard
          label="Resolved"
          value={resolvedCount}
          caption="Closed cases"
          icon={CheckCircle2}
          tone="emerald"
        />
      </div>

      {/* Analytics Charts */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-2xl border border-[#EBDDD4] bg-white p-6 lg:col-span-7">
          <div className="flex items-baseline justify-between gap-4">
            <div>
              <h2 className="font-display text-base font-bold text-[#3D3035]">
                Complaints by category
              </h2>
              <p className="mt-0.5 text-xs text-[#7A6870]">
                Distribution across all active and resolved tickets
              </p>
            </div>
            <span className="font-mono text-xs text-[#7A6870] tabular-nums">
              {totalComplaints} total
            </span>
          </div>

          <div className="mt-6 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EBDDD4" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#6D5B63', fontSize: 12 }}
                  axisLine={{ stroke: '#DFCFC5' }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: '#7A6870', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: '#F7E7CE', fillOpacity: 0.45 }}
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid #EBDDD4',
                    backgroundColor: '#FFFFFF',
                    color: '#3D3035',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" name="Complaints" fill="#D989AC" radius={[6, 6, 0, 0]} maxBarSize={48} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded-2xl border border-[#EBDDD4] bg-white p-6 lg:col-span-5">
          <h2 className="font-display text-base font-bold text-[#3D3035]">
            Resolution status breakdown
          </h2>
          <p className="mt-0.5 text-xs text-[#7A6870]">
            Current ticket share by workflow stage
          </p>

          <div className="mt-4 h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={78}
                  paddingAngle={3}
                >
                  {statusData.map((entry) => (
                    <Cell key={entry.name} fill={STATUS_COLORS[entry.name]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid #EBDDD4',
                    backgroundColor: '#FFFFFF',
                    color: '#3D3035',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-2 grid grid-cols-3 gap-2 border-t border-[#F1E6DF] pt-4 text-center">
            {[
              { label: 'Pending', count: pendingCount, color: 'text-amber-700' },
              { label: 'In Progress', count: inProgressCount, color: 'text-[#9D436D]' },
              { label: 'Resolved', count: resolvedCount, color: 'text-emerald-700' },
            ].map((item) => {
              const pct =
                totalComplaints > 0 ? Math.round((item.count / totalComplaints) * 100) : 0;
              return (
                <div key={item.label}>
                  <p className={`text-xs font-semibold ${item.color}`}>{item.label}</p>
                  <p className="mt-0.5 font-mono text-sm font-bold text-[#3D3035] tabular-nums">
                    {pct}%
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Recent Complaints + Recent Activity */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="overflow-hidden rounded-2xl border border-[#EBDDD4] bg-white lg:col-span-8">
          <div className="flex items-center justify-between border-b border-[#F1E6DF] px-6 py-4">
            <h2 className="font-display text-base font-bold text-[#3D3035]">
              Latest complaints
            </h2>
            <Link
              to="/admin/complaints"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#9D436D] hover:underline whitespace-nowrap"
            >
              <span>Manage all</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] border-collapse text-left text-sm">
              <thead className="border-b border-[#EBDDD4] bg-[#FFF9F5] text-xs font-semibold text-[#6D5B63]">
                <tr>
                  <th className="px-5 py-3">Ticket ID</th>
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Priority</th>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1E6DF]">
                {recentComplaints.map((c) => (
                  <tr key={c.id} className="hover:bg-[#FCF4EA]/70 transition-colors">
                    <td className="px-5 py-3 font-mono text-xs font-medium text-[#9D436D] tabular-nums whitespace-nowrap">
                      {c.ticketId}
                    </td>
                    <td className="px-5 py-3">
                      <p className="truncate max-w-[160px] font-medium text-[#3D3035]">
                        {c.userName}
                      </p>
                      <p className="truncate max-w-[180px] text-xs text-[#7A6870]">{c.title}</p>
                    </td>
                    <td className="px-5 py-3">
                      <PriorityIndicator priority={c.priority} />
                    </td>
                    <td className="px-5 py-3 font-mono text-xs text-[#7A6870] tabular-nums whitespace-nowrap">
                      {formatDate(c.createdAt)}
                    </td>
                    <td className="px-5 py-3">
                      <StatusIndicator status={c.status} />
                    </td>
                    <td className="px-5 py-3 text-right whitespace-nowrap">
                      <Link
                        to={`/admin/complaints?ticket=${c.ticketId}`}
                        className="text-xs font-semibold text-[#3D3035] hover:text-[#9D436D] hover:underline"
                      >
                        Manage
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-2xl border border-[#EBDDD4] bg-white p-6 lg:col-span-4">
          <h2 className="font-display text-base font-bold text-[#3D3035]">
            Recent activity
          </h2>
          <ul className="mt-4 divide-y divide-[#F1E6DF]">
            {recentActivity.map((evt) => (
              <li key={evt.id} className="py-3 first:pt-0 last:pb-0">
                <div className="flex items-baseline justify-between gap-2">
                  <Link
                    to={`/admin/complaints?ticket=${evt.ticketId}`}
                    className="font-mono text-xs font-semibold text-[#9D436D] hover:underline"
                  >
                    {evt.ticketId}
                  </Link>
                  <span className="text-[11px] text-[#7A6870] whitespace-nowrap">
                    {formatRelativeTime(evt.timestamp)}
                  </span>
                </div>
                <p className="mt-0.5 text-sm font-medium text-[#3D3035]">{evt.title}</p>
                <p className="mt-0.5 truncate text-xs text-[#7A6870]">
                  {evt.updatedBy} · {evt.status}
                </p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </DashboardLayout>
  );
}
