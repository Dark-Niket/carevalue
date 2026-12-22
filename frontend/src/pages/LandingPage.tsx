import { ArrowRight } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { DisclaimerBanner } from '../components/ui/DisclaimerBanner';
import { useCareWeave } from '../context/CareWeaveContext';
import { CARE_CATEGORIES, SAMPLE_ACTIVITIES } from '../data/sampleData';
import { formatINR } from '../utils/format';

export function LandingPage() {
  const { setCurrentStep, loadSampleHousehold } = useCareWeave();

  const handleLoadSample = () => {
    loadSampleHousehold();
    setCurrentStep('care-mapper');
  };

  return (
    <div className="space-y-16 sm:space-y-20 animate-cw-enter">
      {/* Asymmetric split hero */}
      <section className="grid items-center gap-10 pt-2 lg:grid-cols-12 lg:gap-12 lg:pt-6">
        <div className="space-y-6 lg:col-span-6">
          <p className="font-mono-tabular text-xs text-[#7b7266]">
            Care replacement &amp; benefit design
          </p>

          <h1 className="font-display-serif text-[38px] leading-[1.06] tracking-[-0.025em] font-normal text-[#1f1b16] sm:text-[52px]">
            Plan family protection around the care your household relies on
          </h1>

          <p className="max-w-[34rem] text-[17px] leading-[1.6] text-[#5e554a]">
            Conventional cover is sized by salary or earned income. CareWeave
            maps unpaid caregiving hours and estimates the practical cost of
            arranging replacement care services.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Button
              size="lg"
              variant="primary"
              onClick={() => setCurrentStep('household')}
            >
              Start household assessment
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            </Button>

            <Button
              size="lg"
              variant="outline"
              onClick={handleLoadSample}
            >
              Load sample household
            </Button>
          </div>
        </div>

        {/* Product moment: live Household Care Ledger preview */}
        <div className="lg:col-span-6">
          <div className="rounded-2xl border border-[#1f1b16]/10 bg-[#fdfbf7] p-5 shadow-[0_8px_24px_rgba(31,27,22,0.06)] sm:p-6">
            <div className="flex items-baseline justify-between border-b border-[#1f1b16]/8 pb-4">
              <div>
                <p className="text-sm font-medium text-[#1f1b16]">
                  Household care ledger
                </p>
                <p className="text-xs text-[#7b7266]">
                  Worked example · 3 dependants
                </p>
              </div>
              <span className="font-mono-tabular text-xs text-[#7b7266]">
                10 hrs / day
              </span>
            </div>

            <div className="divide-y divide-[#1f1b16]/8">
              {SAMPLE_ACTIVITIES.map((item) => {
                const cat = CARE_CATEGORIES[item.category];
                const daily = item.hours_per_day * item.rate_per_hour;
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-4 py-3 text-[13px]"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="h-1.5 w-1.5 shrink-0 rounded-full"
                        style={{ backgroundColor: cat.color }}
                        aria-hidden="true"
                      />
                      <span className="truncate font-medium text-[#1f1b16]">
                        {item.label}
                      </span>
                      <span className="hidden sm:inline text-xs text-[#7b7266]">
                        {cat.label}
                      </span>
                    </div>

                    <div className="font-mono-tabular flex items-center gap-4 shrink-0 text-right">
                      <span className="text-xs text-[#7b7266]">
                        {item.hours_per_day}h × {formatINR(item.rate_per_hour)}
                      </span>
                      <span className="w-16 font-medium text-[#1f1b16]">
                        {formatINR(daily)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-2 grid grid-cols-2 gap-4 border-t border-[#1f1b16]/12 pt-4">
              <div>
                <p className="text-xs text-[#7b7266]">Monthly replacement</p>
                <p className="font-mono-tabular mt-1 text-2xl font-medium tracking-tight text-[#1f1b16]">
                  {formatINR(32700)}
                </p>
                <p className="font-mono-tabular mt-0.5 text-xs text-[#7b7266]">
                  {formatINR(1090)}/day · 30-day basis
                </p>
              </div>

              <div className="border-l border-[#1f1b16]/8 pl-4">
                <p className="text-xs text-[#7b7266]">
                  On {formatINR(500000)} pool
                </p>
                <p className="font-mono-tabular mt-1 text-2xl font-medium tracking-tight text-[#3b1f5e]">
                  15.29 mo
                </p>
                <p className="mt-0.5 text-xs text-[#7b7266]">
                  Hypothetical care duration
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section aria-labelledby="how-it-works-heading" className="space-y-6">
        <div className="flex flex-col gap-1 border-t border-[#1f1b16]/8 pt-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2
              id="how-it-works-heading"
              className="text-xl font-medium text-[#1f1b16]"
            >
              How the CareWeave assessment works
            </h2>
            <p className="mt-1 text-sm text-[#5e554a]">
              A transparent planning walkthrough in under three minutes
            </p>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-[#1f1b16]/8 bg-[#fdfbf7] p-6 space-y-3">
            <span className="font-mono-tabular text-xs text-[#7b7266]">01</span>
            <h3 className="text-[15px] font-medium text-[#1f1b16]">
              Map daily care activities
            </h3>
            <p className="text-[13px] leading-relaxed text-[#5e554a]">
              Record childcare, eldercare, household tasks, and practical support
              with daily hours and editable service-rate assumptions.
            </p>
          </div>

          <div className="rounded-2xl border border-[#1f1b16]/8 bg-[#fdfbf7] p-6 space-y-3">
            <span className="font-mono-tabular text-xs text-[#7b7266]">02</span>
            <h3 className="text-[15px] font-medium text-[#1f1b16]">
              Review replacement-cost impact
            </h3>
            <p className="text-[13px] leading-relaxed text-[#5e554a]">
              View daily, monthly (30-day), and annual (365-day) estimates broken
              down by category and individual activity.
            </p>
          </div>

          <div className="rounded-2xl border border-[#1f1b16]/8 bg-[#fdfbf7] p-6 space-y-3">
            <span className="font-mono-tabular text-xs text-[#7b7266]">03</span>
            <h3 className="text-[15px] font-medium text-[#1f1b16]">
              Explore benefit scenarios
            </h3>
            <p className="text-[13px] leading-relaxed text-[#5e554a]">
              Test hypothetical lump-sum or monthly-support amounts to see how
              many months of replacement care they could sustain.
            </p>
          </div>
        </div>
      </section>

      <DisclaimerBanner />
    </div>
  );
}
