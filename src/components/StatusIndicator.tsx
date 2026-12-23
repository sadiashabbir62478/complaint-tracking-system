import {
  CheckCircle2,
  Clock,
  RefreshCw,
  ArrowDown,
  Minus,
  ArrowUp,
} from 'lucide-react';
import { ComplaintPriority, ComplaintStatus } from '../types';

export function StatusIndicator({ status }: { status: ComplaintStatus }) {
  if (status === ComplaintStatus.RESOLVED) {
    return (
      <span className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 whitespace-nowrap">
        <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>Resolved</span>
      </span>
    );
  }
  if (status === ComplaintStatus.IN_PROGRESS) {
    return (
      <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[#9D436D] whitespace-nowrap">
        <RefreshCw className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>In Progress</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-sm font-medium text-amber-700 whitespace-nowrap">
      <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>Pending</span>
    </span>
  );
}

export function PriorityIndicator({ priority }: { priority: ComplaintPriority }) {
  if (priority === ComplaintPriority.HIGH) {
    return (
      <span className="inline-flex items-center gap-1 text-sm font-medium text-red-700 whitespace-nowrap">
        <ArrowUp className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>High</span>
      </span>
    );
  }
  if (priority === ComplaintPriority.MEDIUM) {
    return (
      <span className="inline-flex items-center gap-1 text-sm font-medium text-[#53434A] whitespace-nowrap">
        <Minus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>Medium</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-sm font-medium text-[#7A6870] whitespace-nowrap">
      <ArrowDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>Low</span>
    </span>
  );
}
