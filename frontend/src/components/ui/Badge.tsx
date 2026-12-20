import React from 'react';
import { CARE_CATEGORIES } from '../../data/sampleData';
import type { CareCategory } from '../../types/careweave';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'neutral' | 'purple' | 'magenta' | 'teal' | 'amber';
  className?: string;
}

const BADGE_CLASSES = {
  neutral: 'bg-[#F3F0F7] text-[#4B3F63] border-[#E2DBE9]',
  purple: 'bg-[#F3EEF9] text-[#3B1F5E] border-[#D8C9EE]',
  magenta: 'bg-[#FCECF3] text-[#A01556] border-[#F5C2DA]',
  teal: 'bg-[#E8F7F5] text-[#0B7369] border-[#B6E6E0]',
  amber: 'bg-[#FEF5E4] text-[#92400E] border-[#F9DC9C]',
};

export function Badge({
  children,
  variant = 'neutral',
  className = '',
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${BADGE_CLASSES[variant]} ${className}`}
    >
      {children}
    </span>
  );
}

export function CategoryBadge({ category }: { category: CareCategory }) {
  const meta = CARE_CATEGORIES[category];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.bgTint} ${meta.borderTint} ${meta.textTint}`}
    >
      <span
        className="h-2 w-2 rounded-full"
        style={{ backgroundColor: meta.color }}
        aria-hidden="true"
      />
      {meta.label}
    </span>
  );
}
