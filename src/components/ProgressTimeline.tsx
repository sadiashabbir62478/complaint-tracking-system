import { CheckCircle2, Clock, RefreshCw, Send, ShieldCheck, User as UserIcon } from 'lucide-react';
import { ComplaintStatus, StatusTimelineEvent, UserRole } from '../types';
import { formatDateTime } from '../utils/formatters';

const STAGES: { key: string; label: string; caption: string; icon: 'send' | 'clock' | 'progress' | 'resolved' }[] = [
  {
    key: 'submitted',
    label: 'Submitted',
    caption: 'Ticket ID generated',
    icon: 'send',
  },
  {
    key: 'pending',
    label: 'Pending',
    caption: 'Awaiting review',
    icon: 'clock',
  },
  {
    key: 'in_progress',
    label: 'In Progress',
    caption: 'Team investigating',
    icon: 'progress',
  },
  {
    key: 'resolved',
    label: 'Resolved',
    caption: 'Solution posted',
    icon: 'resolved',
  },
];

function getStageIndex(status: ComplaintStatus): number {
  if (status === ComplaintStatus.RESOLVED) return 3;
  if (status === ComplaintStatus.IN_PROGRESS) return 2;
  return 1; // Submitted (0) is already complete, Pending (1) is current
}

export function StatusProgressBar({ status }: { status: ComplaintStatus }) {
  const currentIdx = getStageIndex(status);

  return (
    <div aria-label={`Complaint progress: ${status}`} className="w-full">
      <ol className="grid grid-cols-1 gap-4 sm:grid-cols-4 sm:gap-0 relative">
        {STAGES.map((stage, idx) => {
          const isCompleted = idx < currentIdx || (idx === 3 && currentIdx === 3);
          const isCurrent = idx === currentIdx && !(idx === 3 && currentIdx === 3);
          const isReached = idx <= currentIdx;

          const Icon =
            stage.icon === 'resolved'
              ? CheckCircle2
              : stage.icon === 'progress'
                ? RefreshCw
                : stage.icon === 'clock'
                  ? Clock
                  : Send;

          return (
            <li key={stage.key} className="relative flex sm:flex-col items-start sm:items-center gap-3 sm:gap-2.5 sm:text-center">
              {idx < STAGES.length - 1 && (
                <div
                  aria-hidden="true"
                  className={`hidden sm:block absolute top-5 left-[50%] w-full h-0.5 ${
                    idx < currentIdx ? 'bg-[#D989AC]' : 'bg-[#EBDDD4]'
                  }`}
                />
              )}
              <div
                className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                  isCompleted
                    ? 'border-emerald-600 bg-emerald-600 text-white'
                    : isCurrent
                      ? 'border-[#D989AC] bg-[#F7E7CE] text-[#3D3035]'
                      : isReached
                        ? 'border-[#D989AC] bg-[#D989AC] text-[#3D3035]'
                        : 'border-[#EBDDD4] bg-white text-[#9A8890]'
                }`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p
                  className={`text-sm font-semibold ${
                    isReached ? 'text-[#3D3035]' : 'text-[#9A8890]'
                  }`}
                >
                  {stage.label}
                </p>
                <p className="text-xs text-[#7A6870] mt-0.5">{stage.caption}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export function StatusTimelineList({ events }: { events: StatusTimelineEvent[] }) {
  const ordered = [...events].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  return (
    <ol className="space-y-0">
      {ordered.map((event, idx) => {
        const isLast = idx === ordered.length - 1;
        const isAdmin = event.updatedByRole === UserRole.ADMIN;

        return (
          <li key={event.id} className="relative flex gap-4 pb-6 last:pb-0">
            {!isLast && (
              <span
                aria-hidden="true"
                className="absolute left-[15px] top-8 bottom-0 w-px bg-[#EBDDD4]"
              />
            )}
            <div
              className={`relative z-10 mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border ${
                isAdmin
                  ? 'border-[#E8A0BF]/55 bg-[#FBF0F5] text-[#3D3035]'
                  : 'border-[#EBDDD4] bg-[#FFF9F5] text-[#6D5B63]'
              }`}
            >
              {isAdmin ? (
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              ) : (
                <UserIcon className="h-4 w-4" aria-hidden="true" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <p className="text-sm font-semibold text-[#3D3035]">{event.title}</p>
                <time className="font-mono text-xs text-[#7A6870] tabular-nums">
                  {formatDateTime(event.timestamp)}
                </time>
              </div>
              <p className="mt-1 text-sm leading-relaxed text-[#6D5B63]">{event.note}</p>
              <p className="mt-1.5 text-xs text-[#7A6870]">
                <span>{event.updatedBy}</span>
                <span aria-hidden="true" className="mx-1.5">·</span>
                <span>{isAdmin ? 'Support Team' : 'Customer'}</span>
                <span aria-hidden="true" className="mx-1.5">·</span>
                <span>{event.status}</span>
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
