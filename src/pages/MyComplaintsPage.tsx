import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FilePlus2, FolderKanban, Search, X } from 'lucide-react';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { EmptyState } from '../components/EmptyState';
import { PriorityIndicator, StatusIndicator } from '../components/StatusIndicator';
import { useAuth } from '../context/AuthContext';
import { useTickets } from '../context/TicketContext';
import { ComplaintCategory, ComplaintStatus, UserRole } from '../types';
import { formatDate } from '../utils/formatters';

const STATUS_TABS: ('All' | ComplaintStatus)[] = [
  'All',
  ComplaintStatus.PENDING,
  ComplaintStatus.IN_PROGRESS,
  ComplaintStatus.RESOLVED,
];

export function MyComplaintsPage() {
  const { currentUser } = useAuth();
  const { getUserComplaints } = useTickets();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | ComplaintStatus>('All');
  const [categoryFilter, setCategoryFilter] = useState<'All' | ComplaintCategory>('All');

  const userComplaints = useMemo(
    () => (currentUser ? getUserComplaints(currentUser.id) : []),
    [currentUser, getUserComplaints]
  );

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return userComplaints.filter((c) => {
      if (statusFilter !== 'All' && c.status !== statusFilter) return false;
      if (categoryFilter !== 'All' && c.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        c.ticketId.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q)
      );
    });
  }, [userComplaints, searchQuery, statusFilter, categoryFilter]);

  if (!currentUser) return null;

  const hasActiveFilters =
    searchQuery.trim() !== '' || statusFilter !== 'All' || categoryFilter !== 'All';

  const clearFilters = () => {
    setSearchQuery('');
    setStatusFilter('All');
    setCategoryFilter('All');
  };

  return (
    <DashboardLayout
      title="My Complaints"
      breadcrumb="Customer Portal / My Complaints"
      role={UserRole.USER}
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <p className="text-sm text-[#6D5B63]">
          Showing{' '}
          <span className="font-semibold text-[#3D3035] tabular-nums">{filtered.length}</span> of{' '}
          <span className="font-semibold text-[#3D3035] tabular-nums">{userComplaints.length}</span>{' '}
          submitted {userComplaints.length === 1 ? 'complaint' : 'complaints'}.
        </p>
        <Link
          to="/submit-complaint"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[#D989AC] px-4 py-2 text-sm font-semibold text-[#3D3035] hover:bg-[#E8A0BF] transition-colors whitespace-nowrap"
        >
          <FilePlus2 className="h-4 w-4" aria-hidden="true" />
          <span>New Complaint</span>
        </Link>
      </div>

      {/* Filters Toolbar */}
      <div className="mt-5 rounded-xl border border-[#EBDDD4] bg-white p-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {/* Interactive Status Segmented Control */}
          <div
            role="tablist"
            aria-label="Filter complaints by status"
            className="flex flex-wrap items-center gap-1 rounded-lg bg-[#F7E7CE]/55 p-1"
          >
            {STATUS_TABS.map((tab) => {
              const active = statusFilter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setStatusFilter(tab)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-white text-[#3D3035] shadow-xs'
                      : 'text-[#6D5B63] hover:text-[#3D3035]'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9A8890]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search ID or title…"
                aria-label="Search complaints"
                className="w-full rounded-lg border border-[#DFCFC5] bg-white py-2 pl-9 pr-3 text-sm text-[#3D3035] placeholder:text-[#9A8890] focus:outline-2 focus:outline-offset-0 focus:outline-[#D989AC] sm:w-60"
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as 'All' | ComplaintCategory)}
              aria-label="Filter by category"
              className="rounded-lg border border-[#DFCFC5] bg-white px-3 py-2 text-sm text-[#3D3035] focus:outline-2 focus:outline-offset-0 focus:outline-[#D989AC]"
            >
              <option value="All">All categories</option>
              {Object.values(ComplaintCategory).map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center justify-center gap-1 rounded-lg px-2.5 py-2 text-xs font-medium text-[#6D5B63] hover:bg-[#F7E7CE]/55 hover:text-[#3D3035] whitespace-nowrap"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Clear</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Results Table */}
      <div className="mt-5">
        {userComplaints.length === 0 ? (
          <EmptyState
            icon={FolderKanban}
            title="You haven’t submitted any complaints yet"
            description="Start by filing a complaint with the category, priority, and details of your issue."
            action={
              <Link
                to="/submit-complaint"
                className="inline-flex items-center gap-2 rounded-lg bg-[#D989AC] px-4 py-2 text-sm font-semibold text-[#3D3035] hover:bg-[#E8A0BF]"
              >
                <FilePlus2 className="h-4 w-4" />
                <span>Submit Complaint</span>
              </Link>
            }
          />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Search}
            title="No complaints match your filters"
            description="Try adjusting your search term, status tab, or category selection."
            action={
              <button
                type="button"
                onClick={clearFilters}
                className="rounded-lg border border-[#DFCFC5] bg-white px-4 py-2 text-sm font-semibold text-[#3D3035] hover:bg-[#FFF9F5]"
              >
                Reset filters
              </button>
            }
          />
        ) : (
          <div className="overflow-hidden rounded-xl border border-[#EBDDD4] bg-white">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] border-collapse text-left text-sm">
                <thead className="border-b border-[#EBDDD4] bg-[#FFF9F5] text-xs font-semibold text-[#6D5B63]">
                  <tr>
                    <th className="px-5 py-3">Complaint ID</th>
                    <th className="px-5 py-3">Title</th>
                    <th className="px-5 py-3">Category</th>
                    <th className="px-5 py-3">Priority</th>
                    <th className="px-5 py-3">Date</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1E6DF]">
                  {filtered.map((complaint) => (
                    <tr key={complaint.id} className="hover:bg-[#FCF4EA]/70 transition-colors">
                      <td className="px-5 py-3.5 font-mono text-xs font-medium text-[#9D436D] tabular-nums whitespace-nowrap">
                        {complaint.ticketId}
                      </td>
                      <td className="px-5 py-3.5 max-w-[280px]">
                        <p className="truncate font-medium text-[#3D3035]">{complaint.title}</p>
                        {complaint.adminResponse && (
                          <p className="mt-0.5 text-xs text-[#7A6870]">Admin response posted</p>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-[#6D5B63] whitespace-nowrap">
                        {complaint.category}
                      </td>
                      <td className="px-5 py-3.5">
                        <PriorityIndicator priority={complaint.priority} />
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs text-[#7A6870] tabular-nums whitespace-nowrap">
                        {formatDate(complaint.createdAt)}
                      </td>
                      <td className="px-5 py-3.5">
                        <StatusIndicator status={complaint.status} />
                      </td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <Link
                          to={`/complaints/${complaint.id}`}
                          className="inline-flex items-center rounded-lg border border-[#EBDDD4] bg-white px-3 py-1.5 text-xs font-semibold text-[#3D3035] hover:border-[#DFCFC5] hover:bg-[#FFF9F5] transition-colors"
                        >
                          View Details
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
    </DashboardLayout>
  );
}
