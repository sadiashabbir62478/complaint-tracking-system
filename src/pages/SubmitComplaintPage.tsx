import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  FileText,
  Paperclip,
  Upload,
  X,
} from 'lucide-react';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { CloseBackButton } from '../components/CloseBackButton';
import { useAuth } from '../context/AuthContext';
import { useTickets } from '../context/TicketContext';
import { useToast } from '../context/ToastContext';
import {
  Complaint,
  ComplaintAttachment,
  ComplaintCategory,
  ComplaintPriority,
  UserRole,
} from '../types';
import { formatFileSize } from '../utils/formatters';

const CATEGORIES = Object.values(ComplaintCategory);
const PRIORITIES = Object.values(ComplaintPriority);

const PRIORITY_HINTS: Record<ComplaintPriority, string> = {
  [ComplaintPriority.LOW]: 'General question or minor inconvenience',
  [ComplaintPriority.MEDIUM]: 'Partial disruption affecting normal use',
  [ComplaintPriority.HIGH]: 'Urgent issue blocking service or billing',
};

const MAX_FILE_BYTES = 2 * 1024 * 1024; // 2 MB

export function SubmitComplaintPage() {
  const { currentUser } = useAuth();
  const { createComplaint } = useTickets();
  const { showToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ComplaintCategory>(ComplaintCategory.TECHNICAL);
  const [priority, setPriority] = useState<ComplaintPriority>(ComplaintPriority.MEDIUM);
  const [description, setDescription] = useState('');
  const [attachment, setAttachment] = useState<ComplaintAttachment | undefined>(undefined);
  const [fileError, setFileError] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedTicket, setSubmittedTicket] = useState<Complaint | null>(null);

  if (!currentUser) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFileError('');
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_FILE_BYTES) {
      setFileError('Attachment must be 2 MB or smaller.');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    const baseAttachment: ComplaintAttachment = {
      name: file.name,
      size: file.size,
      type: file.type || 'application/octet-stream',
    };

    if (file.type.startsWith('image/') && file.size <= 600 * 1024) {
      const reader = new FileReader();
      reader.onload = () => {
        setAttachment({
          ...baseAttachment,
          dataUrl: typeof reader.result === 'string' ? reader.result : undefined,
        });
      };
      reader.readAsDataURL(file);
    } else {
      setAttachment(baseAttachment);
    }
  };

  const removeAttachment = () => {
    setAttachment(undefined);
    setFileError('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};

    if (title.trim().length < 5) {
      nextErrors.title = 'Please enter a concise title (at least 5 characters).';
    }
    if (description.trim().length < 20) {
      nextErrors.description =
        'Please provide a detailed description (at least 20 characters) so our team can assist faster.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);
    window.setTimeout(() => {
      const created = createComplaint(
        {
          title,
          category,
          priority,
          description,
          attachment,
        },
        currentUser
      );
      setIsSubmitting(false);
      setSubmittedTicket(created);
      showToast('Complaint submitted', `Your tracking ID is ${created.ticketId}.`);
    }, 300);
  };

  const handleSubmitAnother = () => {
    setSubmittedTicket(null);
    setTitle('');
    setCategory(ComplaintCategory.TECHNICAL);
    setPriority(ComplaintPriority.MEDIUM);
    setDescription('');
    setAttachment(undefined);
    setErrors({});
    setFileError('');
  };

  return (
    <DashboardLayout
      title="Submit Complaint"
      breadcrumb="Customer Portal / Submit Complaint"
      role={UserRole.USER}
    >
      {submittedTicket ? (
        <div className="mx-auto max-w-2xl rounded-2xl border border-[#EBDDD4] bg-white p-8 sm:p-10 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
          </div>
          <h2 className="mt-5 font-display text-2xl font-bold text-[#3D3035]">
            Complaint submitted successfully
          </h2>
          <p className="mt-2 text-sm text-[#6D5B63]">
            Your complaint has been logged and assigned a unique tracking ID. Keep this ID handy to check updates anytime.
          </p>

          <div className="mx-auto mt-6 max-w-sm rounded-xl border border-[#E8A0BF]/55 bg-[#F7E7CE]/45 px-6 py-4">
            <p className="text-xs font-medium text-[#6D5B63]">Ticket Tracking ID</p>
            <p className="mt-1 font-mono text-2xl font-semibold tracking-wide text-[#3D3035] tabular-nums">
              {submittedTicket.ticketId}
            </p>
            <p className="mt-2 text-xs text-[#6D5B63]">
              {submittedTicket.category} · {submittedTicket.priority} priority · Pending
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              to={`/complaints/${submittedTicket.id}`}
              className="inline-flex items-center gap-2 rounded-lg bg-[#D989AC] px-5 py-2.5 text-sm font-semibold text-[#3D3035] hover:bg-[#E8A0BF] transition-colors"
            >
              <span>View Complaint Details</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to={`/track-complaint?ticket=${submittedTicket.ticketId}`}
              className="rounded-lg border border-[#DFCFC5] bg-white px-5 py-2.5 text-sm font-semibold text-[#3D3035] hover:bg-[#FFF9F5] transition-colors"
            >
              Track Progress
            </Link>
            <button
              type="button"
              onClick={handleSubmitAnother}
              className="rounded-lg px-4 py-2.5 text-sm font-medium text-[#6D5B63] hover:bg-[#F7E7CE]/55 hover:text-[#3D3035] transition-colors"
            >
              Submit another
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="rounded-2xl border border-[#EBDDD4] bg-white p-6 sm:p-8 space-y-6"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-display text-xl font-bold text-[#3D3035]">
                    Complaint details
                  </h2>
                  <p className="mt-1 text-sm text-[#6D5B63]">
                    Clear details help our support team investigate and resolve your issue quickly.
                  </p>
                </div>
                <CloseBackButton fallbackTo="/dashboard" label="Close complaint form and go back" />
              </div>

              {/* Title */}
              <div>
                <label htmlFor="cmp-title" className="block text-sm font-medium text-[#3D3035]">
                  Complaint title <span className="text-red-600">*</span>
                </label>
                <input
                  id="cmp-title"
                  type="text"
                  maxLength={120}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Example: Duplicate charge on my December invoice"
                  className={`mt-1.5 w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[#3D3035] placeholder:text-[#9A8890] focus:outline-2 focus:outline-offset-0 focus:outline-[#D989AC] ${
                    errors.title ? 'border-red-400' : 'border-[#DFCFC5]'
                  }`}
                />
                {errors.title && <p className="mt-1 text-xs text-red-600">{errors.title}</p>}
              </div>

              {/* Category */}
              <div>
                <label htmlFor="cmp-category" className="block text-sm font-medium text-[#3D3035]">
                  Category <span className="text-red-600">*</span>
                </label>
                <select
                  id="cmp-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ComplaintCategory)}
                  className="mt-1.5 w-full rounded-lg border border-[#DFCFC5] bg-white px-3.5 py-2.5 text-sm text-[#3D3035] focus:outline-2 focus:outline-offset-0 focus:outline-[#D989AC]"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              {/* Priority Selection */}
              <fieldset>
                <legend className="block text-sm font-medium text-[#3D3035]">
                  Priority level <span className="text-red-600">*</span>
                </legend>
                <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {PRIORITIES.map((level) => {
                    const selected = priority === level;
                    return (
                      <button
                        key={level}
                        type="button"
                        onClick={() => setPriority(level)}
                        aria-pressed={selected}
                        className={`rounded-xl border p-3.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D989AC] ${
                          selected
                            ? 'border-[#D989AC] bg-[#F7E7CE]/45'
                            : 'border-[#EBDDD4] bg-white hover:bg-[#FFF9F5]'
                        }`}
                      >
                        <p
                          className={`text-sm font-semibold ${
                            selected ? 'text-[#3D3035]' : 'text-[#3D3035]'
                          }`}
                        >
                          {level}
                        </p>
                        <p className="mt-1 text-xs leading-snug text-[#7A6870]">
                          {PRIORITY_HINTS[level]}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              {/* Description */}
              <div>
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="cmp-desc" className="block text-sm font-medium text-[#3D3035]">
                    Detailed description <span className="text-red-600">*</span>
                  </label>
                  <span className="font-mono text-xs text-[#9A8890] tabular-nums">
                    {description.length}/1500
                  </span>
                </div>
                <textarea
                  id="cmp-desc"
                  rows={6}
                  maxLength={1500}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe what happened, when it occurred, any invoice or reference numbers, and the outcome you are hoping for."
                  className={`mt-1.5 w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm leading-relaxed text-[#3D3035] placeholder:text-[#9A8890] focus:outline-2 focus:outline-offset-0 focus:outline-[#D989AC] ${
                    errors.description ? 'border-red-400' : 'border-[#DFCFC5]'
                  }`}
                />
                {errors.description && (
                  <p className="mt-1 text-xs text-red-600">{errors.description}</p>
                )}
              </div>

              {/* Optional Attachment */}
              <div>
                <label className="block text-sm font-medium text-[#3D3035]">
                  Attachment <span className="font-normal text-[#7A6870]">(optional)</span>
                </label>
                {!attachment ? (
                  <div className="mt-1.5 rounded-xl border border-dashed border-[#DFCFC5] bg-[#FFF9F5] px-5 py-6 text-center">
                    <Upload className="mx-auto h-6 w-6 text-[#9A8890]" aria-hidden="true" />
                    <p className="mt-2 text-sm text-[#53434A]">
                      Attach a screenshot, receipt, or PDF document
                    </p>
                    <p className="mt-0.5 text-xs text-[#7A6870]">
                      PNG, JPG, PDF, or TXT up to 2 MB
                    </p>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".png,.jpg,.jpeg,.pdf,.txt"
                      onChange={handleFileChange}
                      className="sr-only"
                      id="cmp-file"
                    />
                    <label
                      htmlFor="cmp-file"
                      className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#DFCFC5] bg-white px-4 py-2 text-xs font-semibold text-[#3D3035] hover:bg-[#FFF9F5] transition-colors"
                    >
                      <Paperclip className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Choose file</span>
                    </label>
                  </div>
                ) : (
                  <div className="mt-1.5 flex items-center justify-between gap-3 rounded-xl border border-[#EBDDD4] bg-[#F7E7CE]/45 p-3.5">
                    <div className="flex min-w-0 items-center gap-3">
                      {attachment.dataUrl ? (
                        <img
                          src={attachment.dataUrl}
                          alt={attachment.name}
                          className="h-12 w-12 shrink-0 rounded-lg object-cover border border-[#EBDDD4]"
                        />
                      ) : (
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-white text-[#3D3035] border border-[#EBDDD4]">
                          <FileText className="h-5 w-5" aria-hidden="true" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[#3D3035]">
                          {attachment.name}
                        </p>
                        <p className="text-xs text-[#7A6870] tabular-nums">
                          {formatFileSize(attachment.size)}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={removeAttachment}
                      aria-label="Remove attachment"
                      className="rounded-lg p-1.5 text-[#7A6870] hover:bg-white hover:text-red-600 transition-colors"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                )}
                {fileError && <p className="mt-1.5 text-xs text-red-600">{fileError}</p>}
              </div>

              <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#F1E6DF] pt-5">
                <Link
                  to="/dashboard"
                  className="rounded-lg border border-[#DFCFC5] bg-white px-5 py-2.5 text-sm font-medium text-[#53434A] hover:bg-[#FFF9F5] transition-colors"
                >
                  Cancel
                </Link>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center justify-center rounded-lg bg-[#D989AC] px-6 py-2.5 text-sm font-semibold text-[#3D3035] hover:bg-[#E8A0BF] disabled:opacity-60 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D989AC]"
                >
                  {isSubmitting ? 'Submitting…' : 'Submit Complaint'}
                </button>
              </div>
            </form>
          </div>

          {/* Helpful Guidance Side Column */}
          <aside className="lg:col-span-4 space-y-5">
            <div className="rounded-2xl border border-[#EBDDD4] bg-[#F7E7CE]/45 p-6">
              <h3 className="font-display text-base font-bold text-[#3D3035]">
                Before you submit
              </h3>
              <ul className="mt-4 space-y-3 text-sm leading-relaxed text-[#53434A]">
                <li>Include invoice, order, or shipment numbers when applicable.</li>
                <li>Select High priority only for urgent account or billing issues.</li>
                <li>You will receive a unique ticket ID immediately after submitting.</li>
                <li>Check the Notifications tab for updates and written responses.</li>
              </ul>
            </div>

            <div className="rounded-2xl border border-[#EBDDD4] bg-white p-6">
              <h3 className="font-display text-base font-bold text-[#3D3035]">
                Typical response times
              </h3>
              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex items-center justify-between">
                  <dt className="text-[#6D5B63]">High priority</dt>
                  <dd className="font-mono text-xs font-medium text-[#3D3035]">Within 2 hours</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-[#6D5B63]">Medium priority</dt>
                  <dd className="font-mono text-xs font-medium text-[#3D3035]">Within 12 hours</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-[#6D5B63]">Low priority</dt>
                  <dd className="font-mono text-xs font-medium text-[#3D3035]">Within 24 hours</dd>
                </div>
              </dl>
            </div>
          </aside>
        </div>
      )}
    </DashboardLayout>
  );
}
