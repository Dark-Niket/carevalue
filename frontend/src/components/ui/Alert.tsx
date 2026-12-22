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
    container: 'border-[#1f1b16]/10 bg-[#efe9df]/70 text-[#1f1b16]',
    icon: <Info className="h-4 w-4 shrink-0 text-[#5e554a] mt-0.5" strokeWidth={1.5} aria-hidden="true" />,
  },
  warning: {
    container: 'border-[#92400e]/20 bg-[#fbf5e6] text-[#78350f]',
    icon: <AlertTriangle className="h-4 w-4 shrink-0 text-[#92400e] mt-0.5" strokeWidth={1.5} aria-hidden="true" />,
  },
  error: {
    container: 'border-[#dc2626]/20 bg-[#fef2f2] text-[#7f1d1d]',
    icon: <AlertCircle className="h-4 w-4 shrink-0 text-[#dc2626] mt-0.5" strokeWidth={1.5} aria-hidden="true" />,
  },
  success: {
    container: 'border-[#16a34a]/20 bg-[#eef7f1] text-[#14532d]',
    icon: <CheckCircle2 className="h-4 w-4 shrink-0 text-[#16a34a] mt-0.5" strokeWidth={1.5} aria-hidden="true" />,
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
      <div className="flex items-start gap-2.5">
        {style.icon}
        <div className="text-[13px] leading-relaxed text-[#5e554a]">
          {title && <p className="font-medium text-[#1f1b16] mb-0.5">{title}</p>}
          <div>{children}</div>
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
