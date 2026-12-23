import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AlertCircle, ArrowRight, FileSearch, Search } from 'lucide-react';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { PublicLayout } from '../layouts/PublicLayout';
import { CloseBackButton } from '../components/CloseBackButton';
import { PriorityIndicator, StatusIndicator } from '../components/StatusIndicator';
import { StatusProgressBar, StatusTimelineList } from '../components/ProgressTimeline';
import { useAuth } from '../context/AuthContext';
import { useTickets } from '../context/TicketContext';
import { Complaint, UserRole } from '../types';
import { formatDateTime } from '../utils/formatters';

const SAMPLE_IDS = ['RIT-1001', 'RIT-1002', 'RIT-1003', 'RIT-1004'];

export function TrackComplaintPage() {
  const { currentUser } = useAuth();
  const { getComplaintByTicketId, complaints } = useTickets();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialQuery = searchParams.get('ticket') || '';
  const [query, setQuery] = useState(initialQuery);
  const [searchedId, setSearchedId] = useState(initialQuery);
  const [result, setResult] = useState<Complaint | null>(() =>
    initialQuery ? getComplaintByTicketId(initialQuery) || null : null
  );

  // Keep result synced if admin updates a ticket status while viewing
  useEffect(() => {
    if (searchedId) {
      setResult(getComplaintByTicketId(searchedId) || null);
    }
  }, [complaints, searchedId, getComplaintByTicketId]);

  const handleSearch = (e?: React.FormEvent, overrideId?: string) => {
    if (e) e.preventDefault();
    const target = (overrideId ?? query).trim().toUpperCase();
    if (!target) return;
    setQuery(target);
    setSearchedId(target);
    setSearchParams({ ticket: target });
    setResult(getComplaintByTicketId(target) || null);
  };

  const content = (
    <div className={currentUser ? '' : 'mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8'}>
      {/* Search Card */}
      <div className="relative rounded-2xl border border-[#EBDDD4] bg-white p-6 sm:p-8">
        <CloseBackButton
          fallbackTo={
            currentUser
              ? currentUser.role === UserRole.ADMIN
                ? '/admin/dashboard'
                : '/dashboard'
              : '/'
          }
          label="Close tracker and go back"
          className="absolute right-5 top-5"
        />
        <div className="max-w-2xl pr-12">
          <h2 className="font-display text-2xl font-bold tracking-tight text-[#3D3035]">
            Track a complaint by ticket ID
          </h2>
          <p className="mt-2 text-sm text-[#6D5B63]">
            Enter your unique ResolveIt tracking code to check live status updates and view the resolution timeline.
          </p>
        </div>

        <form onSubmit={handleSearch} className="mt-6 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9A8890]"
              aria-hidden="true"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter ticket ID (e.g., RIT-1001)"
              aria-label="Ticket ID"
              className="w-full rounded-lg border border-[#DFCFC5] bg-white py-3 pl-10 pr-4 font-mono text-sm uppercase text-[#3D3035] placeholder:font-sans placeholder:normal-case placeholder:text-[#9A8890] focus:outline-2 focus:outline-offset-0 focus:outline-[#D989AC]"
            />
          </div>
          <button
            type="submit"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[#D989AC] px-6 py-3 text-sm font-semibold text-[#3D3035] hover:bg-[#E8A0BF] transition-colors whitespace-nowrap"
          >
            <FileSearch className="h-4 w-4" aria-hidden="true" />
            <span>Track Ticket</span>
          </button>
        </form>

        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-[#7A6870]">
          <span>Try sample ticket IDs:</span>
          {SAMPLE_IDS.map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => handleSearch(undefined, sample)}
              className="rounded-md border border-[#EBDDD4] bg-[#FFF9F5] px-2.5 py-1 font-mono font-medium text-[#3D3035] hover:border-[#D989AC] hover:bg-[#F7E7CE]/45 transition-colors"
            >
              {sample}
            </button>
          ))}
        </div>
      </div>

      {/* Results Area */}
      {searchedId && !result && (
        <div className="mt-6 rounded-2xl border border-red-200 bg-red-50/70 p-6 sm:p-8 text-center">
          <AlertCircle className="mx-auto h-8 w-8 text-red-600" aria-hidden="true" />
          <h3 className="mt-3 font-display text-lg font-bold text-[#3D3035]">
            No ticket found for “{searchedId}”
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-[#6D5B63]">
            Please double-check the format (for example, <span className="font-mono">RIT-1001</span>) and try again.
          </p>
        </div>
      )}

      {result && (
        <div className="mt-6 space-y-6">
          <div className="rounded-2xl border border-[#EBDDD4] bg-white p-6 sm:p-8">
            <div className="flex flex-col justify-between gap-4 border-b border-[#F1E6DF] pb-6 sm:flex-row sm:items-start">
              <div>
                <p className="font-mono text-xs font-medium text-[#9D436D] tabular-nums">
                  {result.ticketId} · {result.category}
                </p>
                <h3 className="mt-1.5 font-display text-xl font-bold text-[#3D3035]">
                  {result.title}
                </h3>
                <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#7A6870]">
                  <span>Submitted {formatDateTime(result.createdAt)}</span>
                  <span aria-hidden="true">·</span>
                  <span>Last updated {formatDateTime(result.updatedAt)}</span>
                </p>
              </div>
              <div className="flex flex-col items-start gap-2 sm:items-end shrink-0">
                <StatusIndicator status={result.status} />
                <PriorityIndicator priority={result.priority} />
              </div>
            </div>

            <div className="py-8">
              <StatusProgressBar status={result.status} />
            </div>

            {result.adminResponse && (
              <div className="rounded-xl border border-[#E8A0BF]/55 bg-[#F7E7CE]/45 p-5">
                <p className="text-xs font-semibold text-[#3D3035]">
                  Latest response from {result.respondedBy || 'Support Team'}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-[#53434A]">
                  {result.adminResponse}
                </p>
              </div>
            )}

            {currentUser && currentUser.id === result.userId && (
              <div className="mt-5 flex justify-end">
                <Link
                  to={`/complaints/${result.id}`}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#9D436D] hover:underline"
                >
                  <span>View full complaint details</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-[#EBDDD4] bg-white p-6 sm:p-8">
            <h4 className="font-display text-base font-bold text-[#3D3035]">
              Status updates
            </h4>
            <div className="mt-6">
              <StatusTimelineList events={result.timeline} />
            </div>
          </div>
        </div>
      )}
    </div>
  );

  if (currentUser) {
    return (
      <DashboardLayout
        title="Track Complaint"
        breadcrumb={`${currentUser.role === UserRole.ADMIN ? 'Administration' : 'Customer Portal'} / Track Complaint`}
        role={currentUser.role}
      >
        {content}
      </DashboardLayout>
    );
  }

  return <PublicLayout>{content}</PublicLayout>;
}
