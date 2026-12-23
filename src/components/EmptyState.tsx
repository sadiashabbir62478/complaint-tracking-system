import React from 'react';
import { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-[#EBDDD4] bg-white px-6 py-14 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#F7E7CE]/55 text-[#7A6870]">
        <Icon className="h-6 w-6" aria-hidden="true" />
      </div>
      <h3 className="mt-4 text-base font-semibold text-[#3D3035]">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm leading-relaxed text-[#7A6870]">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
