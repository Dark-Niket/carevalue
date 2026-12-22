import React from 'react';

interface CardProps {
  children?: React.ReactNode;
  className?: string;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

const PADDING_MAP = {
  none: '',
  sm: 'p-4',
  md: 'p-5 sm:p-6',
  lg: 'p-6 sm:p-8',
};

export function Card({ children, className = '', padding = 'md' }: CardProps) {
  return (
    <div
      className={`rounded-2xl border border-[#1f1b16]/8 bg-[#fdfbf7] shadow-[0_1px_2px_rgba(31,27,22,0.04)] ${PADDING_MAP[padding]} ${className}`}
    >
      {children}
    </div>
  );
}
