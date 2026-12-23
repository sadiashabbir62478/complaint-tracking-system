import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  ClipboardList,
  FileText,
  Search,
  X,
} from 'lucide-react';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { EmptyState } from '../components/EmptyState';
import { PriorityIndicator, StatusIndicator } from '../components/StatusIndicator';
import { StatusTimelineList } from '../components/ProgressTimeline';
import { useAuth } from '../context/AuthContext';
import { useTickets } from '../context/TicketContext';
import { useToast } from '../context/ToastContext';
import {
  Complaint,
  ComplaintCategory,
  ComplaintPriority,
  ComplaintStatus,
  UserRole,
} from '../types';
import { formatDate, formatDateTime, formatFileSize } from '../utils/formatters';

const STATUS_TABS: ('All' | ComplaintStatus)[] = [
  'All',
  ComplaintStatus.PENDING,
  ComplaintStatus.IN_PROGRESS,
  ComplaintStatus.RESOLVED,
];

export function AdminComplaintsPage() {
  const { currentUser } = useAuth();
  const { complaints, updateComplaintByAdmin } = useTickets();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | ComplaintStatus>('All');
  const [categoryFilter, setCategoryFilter] = useState<'All' | ComplaintCategory>('All');
  const [priorityFilter, setPriorityFilter] = useState<'All' | ComplaintPriority>('All');

  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(
    searchParams.get('ticket')
  );

  // Form states inside detail drawer
  const [editStatus, setEditStatus] = useState<ComplaintStatus>(ComplaintStatus.PENDING);
  const [editResponse, setEditResponse] = useState('');
  const [editNote, setEditNote] = useState('');
  const [saveBanner, setSaveBanner] = useState('');

  const selectedComplaint: Complaint | undefined = useMemo(() => {
    if (!selectedTicketId) return undefined;
    return complaints.find(
      (c) => c.ticketId.toUpperCase() === selectedTicketId.toUpperCase()
    );
  }, [complaints, selectedTicketId]);

  // Open drawer when URL param changes
  useEffect(() => {
    const paramTicket = searchParams.get('ticket');
    if (paramTicket) {
      setSelectedTicketId(paramTicket);
    }
  }, [searchParams]);

  // Sync editor values when selecting a ticket
  useEffect(() => {
    if (selectedComplaint) {
      setEditStatus(selectedComplaint.status);
      setEditResponse(selectedComplaint.adminResponse || '');
      setEditNote('');
      setSaveBanner('');
    }
  }, [selectedComplaint]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...complaints]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .filter((c) => {
        if (statusFilter !== 'All' && c.status !== statusFilter) return false;
        if (categoryFilter !== 'All' && c.category !== categoryFilter) return false;
        if (priorityFilter !== 'All' && c.priority !== priorityFilter) return false;
        if (!q) return true;
        return (
          c.ticketId.toLowerCase().includes(q) ||
          c.title.toLowerCase().includes(q) ||
          c.userName.toLowerCase().includes(q) ||
          c.userEmail.toLowerCase().includes(q)
        );
      });
  }, [complaints, searchQuery, statusFilter, categoryFilter, priorityFilter]);

  if (!currentUser) return null;

  const openComplaint = (ticketId: string) => {
    setSelectedTicketId(ticketId);
    setSearchParams({ ticket: ticketId });
  };

  const closeDrawer = () => {
    setSelectedTicketId(null);
    setSearchParams({});
  };

  const clearFilters = () => {
    setSearchQuery('');
    setStatusFilter('All');
    setCategoryFilter('All');
    setPriorityFilter('All');
  };

  const hasFilters =
    searchQuery.trim() !== '' ||
    statusFilter !== 'All' ||
    categoryFilter !== 'All' ||
    priorityFilter !== 'All';

  const handleSaveUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedComplaint) return;

    const updated = updateComplaintByAdmin(
      {
        complaintId: selectedComplaint.id,
        status: editStatus,
        adminResponse: editResponse,
        note: editNote,
      },
      currentUser
    );

    if (updated) {
      setEditNote('');
      setSaveBanner('Complaint updated and notification sent to the customer.');
      showToast(
        `Ticket ${updated.ticketId} updated`,
        `Status is now ${updated.status}. Customer has been notified.`
      );
    }
  };

  return (
    <DashboardLayout
      title="Manage Complaints"
      breadcrumb="Administration / Manage Complaints"
      role={UserRole.ADMIN}
    >
      {/* Filters Bar */}
      <div className="rounded-xl border border-[#EBDDD4] bg-white p-4">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div
              role="tablist"
              aria-label="Filter complaints by status"
              className="flex flex-wrap items-center gap-1 rounded-lg bg-[#F7E7CE]/55 p-1"
            >
              {STATUS_TABS.map((tab) => {
                const active = statusFilter === tab;
                const count =
                  tab === 'All'
                    ? complaints.length
                    : complaints.filter((c) => c.status === tab).length;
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
                    {tab} <span className="ml-1 font-mono opacity-70 tabular-nums">{count}</span>
                  </button>
                );
              })}
            </div>

            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9A8890]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search ID, title, or customer…"
                aria-label="Search all complaints"
                className="w-full rounded-lg border border-[#DFCFC5] bg-white py-2 pl-9 pr-3 text-sm text-[#3D3035] placeholder:text-[#9A8890] focus:outline-2 focus:outline-offset-0 focus:outline-[#D989AC] lg:w-72"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 border-t border-[#F1E6DF] pt-3">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as 'All' | ComplaintCategory)}
              aria-label="Filter by category"
              className="rounded-lg border border-[#DFCFC5] bg-white px-3 py-1.5 text-sm text-[#3D3035] focus:outline-2 focus:outline-offset-0 focus:outline-[#D989AC]"
            >
              <option value="All">All categories</option>
              {Object.values(ComplaintCategory).map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value as 'All' | ComplaintPriority)}
              aria-label="Filter by priority"
              className="rounded-lg border border-[#DFCFC5] bg-white px-3 py-1.5 text-sm text-[#3D3035] focus:outline-2 focus:outline-offset-0 focus:outline-[#D989AC]"
            >
              <option value="All">All priorities</option>
              {Object.values(ComplaintPriority).map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>

            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#6D5B63] hover:bg-[#F7E7CE]/55 hover:text-[#3D3035]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Clear filters</span>
              </button>
            )}

            <span className="ml-auto text-xs text-[#7A6870] tabular-nums">
              {filtered.length} matching {filtered.length === 1 ? 'ticket' : 'tickets'}
            </span>
          </div>
        </div>
      </div>

      {/* Complaints Table */}
      <div className="mt-5">
        {filtered.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            title="No complaints match your filters"
            description="Try clearing your search or choosing a different status, category, or priority filter."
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
              <table className="w-full min-w-[820px] border-collapse text-left text-sm">
                <thead className="border-b border-[#EBDDD4] bg-[#FFF9F5] text-xs font-semibold text-[#6D5B63]">
                  <tr>
                    <th className="px-5 py-3">Ticket ID</th>
                    <th className="px-5 py-3">Complaint</th>
                    <th className="px-5 py-3">Customer</th>
                    <th className="px-5 py-3">Category</th>
                    <th className="px-5 py-3">Priority</th>
                    <th className="px-5 py-3">Date</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1E6DF]">
                  {filtered.map((c) => {
                    const isSelected = selectedComplaint?.id === c.id;
                    return (
                      <tr
                        key={c.id}
                        className={`transition-colors ${
                          isSelected ? 'bg-[#F7E7CE]/45' : 'hover:bg-[#FCF4EA]/70'
                        }`}
                      >
                        <td className="px-5 py-3.5 font-mono text-xs font-medium text-[#9D436D] tabular-nums whitespace-nowrap">
                          {c.ticketId}
                        </td>
                        <td className="px-5 py-3.5 max-w-[240px]">
                          <p className="truncate font-medium text-[#3D3035]">{c.title}</p>
                        </td>
                        <td className="px-5 py-3.5 max-w-[180px]">
                          <p className="truncate font-medium text-[#3D3035]">{c.userName}</p>
                          <p className="truncate text-xs text-[#7A6870]">{c.userEmail}</p>
                        </td>
                        <td className="px-5 py-3.5 text-[#6D5B63] whitespace-nowrap">
                          {c.category}
                        </td>
                        <td className="px-5 py-3.5">
                          <PriorityIndicator priority={c.priority} />
                        </td>
                        <td className="px-5 py-3.5 font-mono text-xs text-[#7A6870] tabular-nums whitespace-nowrap">
                          {formatDate(c.createdAt)}
                        </td>
                        <td className="px-5 py-3.5">
                          <StatusIndicator status={c.status} />
                        </td>
                        <td className="px-5 py-3.5 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => openComplaint(c.ticketId)}
                            className="inline-flex items-center rounded-lg border border-[#DFCFC5] bg-white px-3 py-1.5 text-xs font-semibold text-[#3D3035] hover:bg-[#FFF9F5] transition-colors"
                          >
                            Review & Update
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

      {/* Complaint Review & Update Slide-over Drawer */}
      {selectedComplaint && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="drawer-ticket-title"
        >
          <div
            className="fixed inset-0 bg-[#32262B]/50 backdrop-blur-xs"
            onClick={closeDrawer}
            aria-hidden="true"
          />
          <div className="relative z-10 flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl">
            {/* Drawer Header */}
            <div className="flex items-start justify-between gap-4 border-b border-[#EBDDD4] px-6 py-5">
              <div className="min-w-0">
                <p className="font-mono text-xs font-semibold text-[#9D436D] tabular-nums">
                  {selectedComplaint.ticketId} · {selectedComplaint.category}
                </p>
                <h2
                  id="drawer-ticket-title"
                  className="mt-1 font-display text-lg font-bold text-[#3D3035]"
                >
                  {selectedComplaint.title}
                </h2>
                <p className="mt-1 text-xs text-[#7A6870]">
                  Submitted by <strong className="text-[#53434A]">{selectedComplaint.userName}</strong>{' '}
                  ({selectedComplaint.userEmail}) on {formatDateTime(selectedComplaint.createdAt)}
                </p>
              </div>
              <button
                type="button"
                onClick={closeDrawer}
                aria-label="Close complaint panel"
                className="rounded-lg p-2 text-[#7A6870] hover:bg-[#F7E7CE]/55 hover:text-[#3D3035]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Drawer Body */}
            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-xl border border-[#EBDDD4] bg-[#FFF9F5] px-4 py-3 text-sm">
                <div>
                  <span className="text-xs text-[#7A6870]">Status</span>
                  <div className="mt-0.5">
                    <StatusIndicator status={selectedComplaint.status} />
                  </div>
                </div>
                <div>
                  <span className="text-xs text-[#7A6870]">Priority</span>
                  <div className="mt-0.5">
                    <PriorityIndicator priority={selectedComplaint.priority} />
                  </div>
                </div>
                <div>
                  <span className="text-xs text-[#7A6870]">Last updated</span>
                  <p className="mt-0.5 font-mono text-xs text-[#53434A] tabular-nums">
                    {formatDateTime(selectedComplaint.updatedAt)}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-[#3D3035]">Customer description</h3>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-[#53434A]">
                  {selectedComplaint.description}
                </p>
              </div>

              {selectedComplaint.attachment && (
                <div>
                  <h3 className="text-sm font-semibold text-[#3D3035]">Attachment</h3>
                  <div className="mt-2 flex items-center gap-3 rounded-xl border border-[#EBDDD4] bg-[#FFF9F5] p-3">
                    {selectedComplaint.attachment.dataUrl ? (
                      <img
                        src={selectedComplaint.attachment.dataUrl}
                        alt={selectedComplaint.attachment.name}
                        className="h-14 w-14 shrink-0 rounded-lg object-cover border border-[#EBDDD4]"
                      />
                    ) : (
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#EBDDD4] bg-white text-[#3D3035]">
                        <FileText className="h-5 w-5" aria-hidden="true" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-[#3D3035]">
                        {selectedComplaint.attachment.name}
                      </p>
                      <p className="text-xs text-[#7A6870] tabular-nums">
                        {formatFileSize(selectedComplaint.attachment.size)}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Update Form */}
              <form
                onSubmit={handleSaveUpdate}
                className="rounded-xl border border-[#E8A0BF]/55 bg-[#F7E7CE]/45 p-5 space-y-4"
              >
                <h3 className="font-display text-base font-bold text-[#3D3035]">
                  Update status & respond
                </h3>

                {saveBanner && (
                  <div className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs font-medium text-emerald-800">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>{saveBanner}</span>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="admin-status-select"
                    className="block text-sm font-medium text-[#3D3035]"
                  >
                    Complaint status
                  </label>
                  <select
                    id="admin-status-select"
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as ComplaintStatus)}
                    className="mt-1.5 w-full rounded-lg border border-[#DFCFC5] bg-white px-3.5 py-2.5 text-sm font-medium text-[#3D3035] focus:outline-2 focus:outline-offset-0 focus:outline-[#D989AC]"
                  >
                    {Object.values(ComplaintStatus).map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="admin-response-text"
                    className="block text-sm font-medium text-[#3D3035]"
                  >
                    Admin response (visible to customer)
                  </label>
                  <textarea
                    id="admin-response-text"
                    rows={4}
                    value={editResponse}
                    onChange={(e) => setEditResponse(e.target.value)}
                    placeholder="Write a clear explanation of the investigation, action taken, or resolution…"
                    className="mt-1.5 w-full rounded-lg border border-[#DFCFC5] bg-white px-3.5 py-2.5 text-sm leading-relaxed text-[#3D3035] placeholder:text-[#9A8890] focus:outline-2 focus:outline-offset-0 focus:outline-[#D989AC]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="admin-timeline-note"
                    className="block text-sm font-medium text-[#3D3035]"
                  >
                    Optional timeline summary note
                  </label>
                  <input
                    id="admin-timeline-note"
                    type="text"
                    value={editNote}
                    onChange={(e) => setEditNote(e.target.value)}
                    placeholder="Brief update label for the status history"
                    className="mt-1.5 w-full rounded-lg border border-[#DFCFC5] bg-white px-3.5 py-2 text-sm text-[#3D3035] placeholder:text-[#9A8890] focus:outline-2 focus:outline-offset-0 focus:outline-[#D989AC]"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={closeDrawer}
                    className="rounded-lg border border-[#DFCFC5] bg-white px-4 py-2 text-sm font-medium text-[#53434A] hover:bg-[#FFF9F5]"
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    className="rounded-lg bg-[#D989AC] px-5 py-2 text-sm font-semibold text-[#3D3035] hover:bg-[#E8A0BF] transition-colors"
                  >
                    Save Update & Notify User
                  </button>
                </div>
              </form>

              {/* Timeline */}
              <div>
                <h3 className="font-display text-sm font-bold text-[#3D3035]">
                  Status history
                </h3>
                <div className="mt-4">
                  <StatusTimelineList events={selectedComplaint.timeline} />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
