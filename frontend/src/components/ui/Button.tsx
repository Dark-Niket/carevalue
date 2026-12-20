import React from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[#3B1F5E] text-white hover:bg-[#2D164A] focus-visible:ring-[#3B1F5E] shadow-sm',
  secondary:
    'bg-[#C81E6E] text-white hover:bg-[#A8165B] focus-visible:ring-[#C81E6E] shadow-sm',
  outline:
    'border border-[#D5CCE3] bg-white text-[#1E1633] hover:bg-[#F6F3FA] focus-visible:ring-[#3B1F5E]',
  ghost:
    'bg-transparent text-[#4B3F63] hover:bg-[#F1ECF8] focus-visible:ring-[#3B1F5E]',
  danger:
    'border border-[#F5C2D1] bg-[#FFF5F7] text-[#B91C1C] hover:bg-[#FFE4EA] focus-visible:ring-[#B91C1C]',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-sm rounded-lg',
  md: 'px-4 py-2.5 text-sm rounded-xl',
  lg: 'px-6 py-3 text-base rounded-xl',
};

export function Button({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled,
  className = '',
  children,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={`inline-flex items-center justify-center gap-2 font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-55 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...props}
    >
      {isLoading && (
        <span
          aria-hidden="true"
          className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
        />
      )}
      {children}
    </button>
  );
}
