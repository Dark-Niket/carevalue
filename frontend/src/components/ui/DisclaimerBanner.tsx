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
        className={`flex items-start gap-2.5 rounded-xl border border-[#E6E0EE] bg-[#F7F4FB] px-4 py-3 text-xs text-[#4B3F63] ${className}`}
      >
        <ShieldCheck
          className="h-4 w-4 shrink-0 text-[#3B1F5E] mt-0.5"
          aria-hidden="true"
        />
        <p>
          <strong>Prototype notice:</strong> Estimates reflect the practical cost
          of arranging replacement care services based on entered or illustrative
          rates—not the worth of a caregiver, and not an insurance quote,
          underwriting decision, or financial recommendation.
        </p>
      </div>
    );
  }

  return (
    <div
      className={`rounded-2xl border border-[#D8C9EE] bg-[#F8F5FC] p-5 text-sm text-[#3B2E54] ${className}`}
    >
      <div className="flex items-start gap-3">
        <div className="rounded-lg bg-[#3B1F5E]/10 p-2 text-[#3B1F5E]">
          <ShieldCheck className="h-5 w-5" aria-hidden="true" />
        </div>
        <div className="space-y-1.5">
          <h3 className="font-semibold text-[#1E1633]">
            Important methodology &amp; prototype safeguards
          </h3>
          <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm text-[#4B3F63]">
            <li>
              <strong>Replacement cost, not human worth:</strong> Numbers show
              the estimated practical cost of arranging replacement services.
            </li>
            <li>
              <strong>Illustrative or user-entered rates:</strong> Service rates
              are not verified market quotations or guaranteed local prices.
            </li>
            <li>
              <strong>Hypothetical benefit exploration:</strong> This prototype
              does not issue insurance policies, calculate premiums, or make
              eligibility or underwriting decisions.
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
