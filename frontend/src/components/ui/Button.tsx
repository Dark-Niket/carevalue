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
    'bg-[#3b1f5e] text-[#fdfbf7] hover:bg-[#2d164a] focus-visible:ring-[#3b1f5e]',
  secondary:
    'bg-[#1f1b16] text-[#fdfbf7] hover:bg-[#332d25] focus-visible:ring-[#1f1b16]',
  outline:
    'border border-[#1f1b16]/15 bg-[#fdfbf7] text-[#1f1b16] hover:bg-[#efe9df] focus-visible:ring-[#3b1f5e]',
  ghost:
    'bg-transparent text-[#5e554a] hover:bg-[#efe9df] hover:text-[#1f1b16] focus-visible:ring-[#3b1f5e]',
  danger:
    'border border-[#dc2626]/25 bg-[#fef2f2] text-[#b91c1c] hover:bg-[#fee2e2] focus-visible:ring-[#dc2626]',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-[13px] rounded-lg',
  md: 'h-10 px-4 text-[14px] rounded-lg',
  lg: 'h-11 px-5 text-[15px] rounded-[10px]',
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
      className={`inline-flex items-center justify-center gap-2 font-medium transition-[background-color,border-color,color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#f7f4ee] disabled:cursor-not-allowed disabled:opacity-50 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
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
