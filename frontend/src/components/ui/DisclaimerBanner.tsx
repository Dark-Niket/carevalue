import { ShieldCheck } from 'lucide-react';

interface DisclaimerBannerProps {
  compact?: boolean;
  className?: string;
}

export function DisclaimerBanner({
  compact = false,
  className = '',
}: DisclaimerBannerProps) {
  if (compact) {
    return (
      <div
        className={`flex items-start gap-2.5 rounded-xl border border-[#1f1b16]/8 bg-[#efe9df]/60 px-4 py-3 text-xs leading-relaxed text-[#5e554a] ${className}`}
      >
        <ShieldCheck
          className="h-4 w-4 shrink-0 text-[#5e554a] mt-0.5"
          strokeWidth={1.5}
          aria-hidden="true"
        />
        <p>
          <span className="font-medium text-[#1f1b16]">Prototype notice:</span>{' '}
          Estimates reflect the practical cost of arranging replacement care
          services based on entered or illustrative rates—not the worth of a
          caregiver, and not an insurance quote, underwriting decision, or
          financial recommendation.
        </p>
      </div>
    );
  }

  return (
    <div
      className={`rounded-2xl border border-[#1f1b16]/8 bg-[#efe9df]/55 p-5 sm:p-6 text-sm text-[#5e554a] ${className}`}
    >
      <div className="flex items-start gap-3">
        <ShieldCheck
          className="h-4 w-4 shrink-0 text-[#3b1f5e] mt-1"
          strokeWidth={1.5}
          aria-hidden="true"
        />
        <div className="space-y-2">
          <h3 className="text-[15px] font-medium text-[#1f1b16]">
            Important methodology &amp; prototype safeguards
          </h3>
          <ul className="list-disc pl-4 space-y-1 text-[13px] leading-relaxed text-[#5e554a]">
            <li>
              <span className="font-medium text-[#1f1b16]">
                Replacement cost, not human worth:
              </span>{' '}
              Numbers show the estimated practical cost of arranging replacement
              services.
            </li>
            <li>
              <span className="font-medium text-[#1f1b16]">
                Illustrative or user-entered rates:
              </span>{' '}
              Service rates are not verified market quotations or guaranteed
              local prices.
            </li>
            <li>
              <span className="font-medium text-[#1f1b16]">
                Hypothetical benefit exploration:
              </span>{' '}
              This prototype does not issue insurance policies, calculate
              premiums, or make eligibility or underwriting decisions.
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
