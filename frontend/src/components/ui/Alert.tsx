import React from 'react';
import { AlertCircle, CheckCircle2, Info, AlertTriangle } from 'lucide-react';

export type AlertVariant = 'info' | 'warning' | 'error' | 'success';

interface AlertProps {
  variant?: AlertVariant;
  title?: string;
  children: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

const ALERT_STYLES: Record<
  AlertVariant,
  { container: string; icon: React.ReactNode }
> = {
  info: {
    container: 'border-[#B6E6E0] bg-[#F2FBF9] text-[#0B534B]',
    icon: <Info className="h-5 w-5 shrink-0 text-[#0D9488]" aria-hidden="true" />,
  },
  warning: {
    container: 'border-[#F7D794] bg-[#FFFBEB] text-[#78350F]',
    icon: <AlertTriangle className="h-5 w-5 shrink-0 text-[#D97706]" aria-hidden="true" />,
  },
  error: {
    container: 'border-[#FECACA] bg-[#FEF2F2] text-[#7F1D1D]',
    icon: <AlertCircle className="h-5 w-5 shrink-0 text-[#DC2626]" aria-hidden="true" />,
  },
  success: {
    container: 'border-[#BBF7D0] bg-[#F0FDF4] text-[#14532D]',
    icon: <CheckCircle2 className="h-5 w-5 shrink-0 text-[#16A34A]" aria-hidden="true" />,
  },
};

export function Alert({
  variant = 'info',
  title,
  children,
  action,
  className = '',
}: AlertProps) {
  const style = ALERT_STYLES[variant];
  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={`flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-start sm:justify-between ${style.container} ${className}`}
    >
      <div className="flex items-start gap-3">
        {style.icon}
        <div className="text-sm leading-relaxed">
          {title && <p className="font-semibold mb-0.5">{title}</p>}
          <div>{children}</div>
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
