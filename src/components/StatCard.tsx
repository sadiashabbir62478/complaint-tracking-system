import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: number | string;
  caption?: string;
  icon: LucideIcon;
  tone?: 'navy' | 'amber' | 'sky' | 'emerald' | 'slate';
}

const TONE_MAP = {
  navy: 'bg-[#F7E7CE] text-[#3D3035]',
  amber: 'bg-amber-50 text-amber-700',
  sky: 'bg-[#FBF0F5] text-[#9D436D]',
  emerald: 'bg-emerald-50 text-emerald-700',
  slate: 'bg-[#F7E7CE]/55 text-[#53434A]',
};

export function StatCard({
  label,
  value,
  caption,
  icon: Icon,
  tone = 'navy',
}: StatCardProps) {
  return (
    <div className="rounded-xl border border-[#EBDDD4] bg-white p-5 transition-colors hover:border-[#DFCFC5]">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-[#6D5B63]">{label}</p>
          <p className="mt-2 font-display text-3xl font-bold tracking-tight text-[#3D3035] tabular-nums">
            {value}
          </p>
        </div>
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${TONE_MAP[tone]}`}>
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>
      </div>
      {caption && <p className="mt-3 text-xs text-[#7A6870]">{caption}</p>}
    </div>
  );
}
