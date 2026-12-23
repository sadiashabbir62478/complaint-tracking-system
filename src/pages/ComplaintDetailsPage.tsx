import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  FileSearch,
  FileText,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { CloseBackButton } from '../components/CloseBackButton';
import { EmptyState } from '../components/EmptyState';
import { PriorityIndicator, StatusIndicator } from '../components/StatusIndicator';
import { StatusProgressBar, StatusTimelineList } from '../components/ProgressTimeline';
import { useAuth } from '../context/AuthContext';
import { useTickets } from '../context/TicketContext';
import { UserRole } from '../types';
import { formatDateTime, formatFileSize } from '../utils/formatters';

export function ComplaintDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { currentUser } = useAuth();
  const { getComplaintById } = useTickets();

  if (!currentUser) return null;

  const complaint = id ? getComplaintById(id) : undefined;
  const isOwner = complaint && complaint.userId === currentUser.id;

  if (!complaint || !isOwner) {
    return (
      <DashboardLayout
        title="Complaint Details"
        breadcrumb="Customer Portal / My Complaints / Not Found"
        role={UserRole.USER}
      >
        <EmptyState
          icon={AlertCircle}
          title="Complaint not found"
          description="We could not find this complaint under your account. It may have been removed or belong to another user."
          action={
            <Link
              to="/complaints"
              className="rounded-lg bg-[#D989AC] px-4 py-2 text-sm font-semibold text-[#3D3035] hover:bg-[#E8A0BF]"
            >
              Back to My Complaints
            </Link>
          }
        />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      title={complaint.ticketId}
      breadcrumb={`Customer Portal / My Complaints / ${complaint.ticketId}`}
      role={UserRole.USER}
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/complaints"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#6D5B63] hover:text-[#3D3035] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to My Complaints</span>
        </Link>

        <div className="flex items-center gap-2.5">
          <Link
            to={`/track-complaint?ticket=${complaint.ticketId}`}
            className="inline-flex items-center gap-2 rounded-lg border border-[#DFCFC5] bg-white px-4 py-2 text-sm font-semibold text-[#3D3035] hover:bg-[#FFF9F5] transition-colors"
          >
            <FileSearch className="h-4 w-4" aria-hidden="true" />
            <span>Open Tracker View</span>
          </Link>
          <CloseBackButton fallbackTo="/complaints" label="Close complaint details and go back" />
        </div>
      </div>

      {/* Main Header + Progress Bar */}
      <div className="rounded-2xl border border-[#EBDDD4] bg-white p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-4 border-b border-[#F1E6DF] pb-6 sm:flex-row sm:items-start">
          <div className="min-w-0">
            <p className="font-mono text-xs font-medium text-[#9D436D] tabular-nums">
              {complaint.ticketId} · {complaint.category}
            </p>
            <h2 className="headline-balance mt-1.5 font-display text-2xl font-bold tracking-tight text-[#3D3035]">
              {complaint.title}
            </h2>
          </div>
          <div className="shrink-0">
            <StatusIndicator status={complaint.status} />
          </div>
        </div>

        <div className="pt-8 pb-2">
          <StatusProgressBar status={complaint.status} />
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Description, Attachment & Admin Response */}
        <div className="space-y-6 lg:col-span-8">
          <section className="rounded-2xl border border-[#EBDDD4] bg-white p-6 sm:p-8">
            <h3 className="font-display text-base font-bold text-[#3D3035]">
              Complaint description
            </h3>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-[#53434A]">
              {complaint.description}
            </p>

            {complaint.attachment && (
              <div className="mt-6 border-t border-[#F1E6DF] pt-5">
                <p className="text-xs font-semibold text-[#6D5B63]">Submitted attachment</p>
                <div className="mt-2.5 flex items-center gap-3 rounded-xl border border-[#EBDDD4] bg-[#FFF9F5] p-3">
                  {complaint.attachment.dataUrl ? (
                    <img
                      src={complaint.attachment.dataUrl}
                      alt={complaint.attachment.name}
                      className="h-14 w-14 shrink-0 rounded-lg object-cover border border-[#EBDDD4]"
                    />
                  ) : (
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-[#EBDDD4] bg-white text-[#3D3035]">
                      <FileText className="h-5 w-5" aria-hidden="true" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[#3D3035]">
                      {complaint.attachment.name}
                    </p>
                    <p className="text-xs text-[#7A6870] tabular-nums">
                      {formatFileSize(complaint.attachment.size)} · {complaint.attachment.type}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* Admin Response */}
          <section className="rounded-2xl border border-[#E8A0BF]/55 bg-[#F7E7CE]/45 p-6 sm:p-8">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="h-5 w-5 text-[#3D3035]" aria-hidden="true" />
              <h3 className="font-display text-base font-bold text-[#3D3035]">
                Support team response
              </h3>
            </div>

            {complaint.adminResponse ? (
              <div className="mt-4">
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-[#3D3035]">
                  {complaint.adminResponse}
                </p>
                <p className="mt-4 text-xs text-[#6D5B63]">
                  Responded by{' '}
                  <span className="font-semibold text-[#3D3035]">
                    {complaint.respondedBy || 'Support Team'}
                  </span>
                  {complaint.respondedAt && (
                    <>
                      {' '}
                      · <span className="font-mono tabular-nums">{formatDateTime(complaint.respondedAt)}</span>
                    </>
                  )}
                </p>
              </div>
            ) : (
              <p className="mt-3 text-sm leading-relaxed text-[#6D5B63]">
                No administrator response has been posted yet. Our support team is reviewing your request and will post a written update here.
              </p>
            )}
          </section>

          {/* Status History Timeline */}
          <section className="rounded-2xl border border-[#EBDDD4] bg-white p-6 sm:p-8">
            <h3 className="font-display text-base font-bold text-[#3D3035]">
              Status history & timeline
            </h3>
            <div className="mt-6">
              <StatusTimelineList events={complaint.timeline} />
            </div>
          </section>
        </div>

        {/* Metadata Sidebar */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="rounded-2xl border border-[#EBDDD4] bg-white p-6">
            <h3 className="font-display text-base font-bold text-[#3D3035]">
              Ticket information
            </h3>
            <dl className="mt-5 divide-y divide-[#F1E6DF] text-sm">
              <div className="flex items-center justify-between py-3">
                <dt className="text-[#7A6870]">Ticket ID</dt>
                <dd className="font-mono text-xs font-semibold text-[#3D3035] tabular-nums">
                  {complaint.ticketId}
                </dd>
              </div>
              <div className="flex items-center justify-between py-3">
                <dt className="text-[#7A6870]">Category</dt>
                <dd className="font-medium text-[#3D3035]">{complaint.category}</dd>
              </div>
              <div className="flex items-center justify-between py-3">
                <dt className="text-[#7A6870]">Priority</dt>
                <dd>
                  <PriorityIndicator priority={complaint.priority} />
                </dd>
              </div>
              <div className="flex items-center justify-between py-3">
                <dt className="text-[#7A6870]">Current status</dt>
                <dd>
                  <StatusIndicator status={complaint.status} />
                </dd>
              </div>
              <div className="flex items-center justify-between py-3">
                <dt className="text-[#7A6870]">Submitted</dt>
                <dd className="font-mono text-xs text-[#53434A] tabular-nums">
                  {formatDateTime(complaint.createdAt)}
                </dd>
              </div>
              <div className="flex items-center justify-between py-3">
                <dt className="text-[#7A6870]">Last updated</dt>
                <dd className="font-mono text-xs text-[#53434A] tabular-nums">
                  {formatDateTime(complaint.updatedAt)}
                </dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </DashboardLayout>
  );
}
