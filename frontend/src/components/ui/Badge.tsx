import React from 'react';
import { CARE_CATEGORIES } from '../../data/sampleData';
import type { CareCategory } from '../../types/careweave';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'neutral' | 'purple' | 'magenta' | 'teal' | 'amber';
  className?: string;
}

const BADGE_CLASSES = {
  neutral: 'bg-[#efe9df] text-[#5e554a] border-[#1f1b16]/8',
  purple: 'bg-[#f0ebf5] text-[#3b1f5e] border-[#3b1f5e]/15',
  magenta: 'bg-[#efe9df] text-[#5e554a] border-[#1f1b16]/10',
  teal: 'bg-[#eef7f1] text-[#15803d] border-[#16a34a]/20',
  amber: 'bg-[#fbf5e6] text-[#92400e] border-[#92400e]/15',
};

export function Badge({
  children,
  variant = 'neutral',
  className = '',
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium ${BADGE_CLASSES[variant]} ${className}`}
    >
      {children}
    </span>
  );
}

export function CategoryBadge({ category }: { category: CareCategory }) {
  const meta = CARE_CATEGORIES[category];
  return (
    <span className="inline-flex items-center gap-2 rounded-md border border-[#1f1b16]/8 bg-[#f7f4ee] px-2 py-0.5 text-xs font-medium text-[#1f1b16]">
      <span
        className="h-1.5 w-1.5 shrink-0 rounded-full"
        style={{ backgroundColor: meta.color }}
        aria-hidden="true"
      />
      {meta.label}
    </span>
  );
}
