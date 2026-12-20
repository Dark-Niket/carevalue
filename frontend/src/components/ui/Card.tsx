import React from 'react';

interface CardProps {
  children?: React.ReactNode;
  className?: string;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

const PADDING_MAP = {
  none: '',
  sm: 'p-4',
  md: 'p-6',
  lg: 'p-6 sm:p-8',
};

export function Card({ children, className = '', padding = 'md' }: CardProps) {
  return (
    <div
      className={`rounded-2xl border border-[#E6E0EE] bg-white shadow-[0_1px_3px_rgba(30,22,51,0.05)] ${PADDING_MAP[padding]} ${className}`}
    >
      {children}
    </div>
  );
}
