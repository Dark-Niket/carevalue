import { ArrowRight, Calculator, ClipboardList, HeartHandshake, Sparkles } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { DisclaimerBanner } from '../components/ui/DisclaimerBanner';
import { useCareWeave } from '../context/CareWeaveContext';

export function LandingPage() {
  const { setCurrentStep, loadSampleHousehold } = useCareWeave();

  const handleLoadSample = () => {
    loadSampleHousehold();
    setCurrentStep('care-mapper');
  };

  return (
    <div className="space-y-10">
      <section className="relative overflow-hidden rounded-3xl bg-[#3B1F5E] px-6 py-10 text-white shadow-lg sm:px-10 sm:py-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-[#C81E6E]/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-20 left-1/3 h-64 w-64 rounded-full bg-[#0D9488]/20 blur-3xl"
        />

        <div className="relative max-w-3xl space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-semibold text-[#FDE68A]">
            <span>CareWeave Prototype</span>
            <span aria-hidden="true">•</span>
            <span>Unpaid Care Visibility &amp; Benefit Design</span>
          </div>

          <h1 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-[42px]">
            Plan family protection around the care your household relies on.
          </h1>

          <p className="text-base leading-relaxed text-[#E9E1F5] sm:text-lg">
            Conventional cover is often sized by salary or earned income.
            CareWeave helps households map unpaid caregiving activities and
            estimate the practical cost of arranging replacement care services.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Button
              size="lg"
              variant="secondary"
              onClick={() => setCurrentStep('household')}
            >
              Start household assessment
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>

            <Button
              size="lg"
              variant="outline"
              onClick={handleLoadSample}
              className="border-white/30 bg-white/10 text-white hover:bg-white/20"
            >
              <Sparkles className="h-4 w-4 text-[#FDE68A]" aria-hidden="true" />
              Load sample household
            </Button>
          </div>
        </div>
      </section>

      <section aria-labelledby="how-it-works-heading" className="space-y-4">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2
              id="how-it-works-heading"
              className="text-xl font-bold text-[#1E1633]"
            >
              How the CareWeave assessment works
            </h2>
            <p className="text-sm text-[#5B526B]">
              A transparent, step-by-step planning walkthrough in under 3 minutes.
            </p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <Card className="flex flex-col gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F3EEF9] text-[#3B1F5E]">
              <ClipboardList className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="text-base font-bold text-[#1E1633]">
              1. Map daily care activities
            </h3>
            <p className="text-sm leading-relaxed text-[#5B526B]">
              Record childcare, eldercare, household tasks, and practical support
              along with daily hours and editable service-rate assumptions.
            </p>
          </Card>

          <Card className="flex flex-col gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FCECF3] text-[#C81E6E]">
              <Calculator className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="text-base font-bold text-[#1E1633]">
              2. Review replacement-cost impact
            </h3>
            <p className="text-sm leading-relaxed text-[#5B526B]">
              View daily, monthly (30-day), and annual (365-day) estimates broken
              down by category and individual activity.
            </p>
          </Card>

          <Card className="flex flex-col gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E8F7F5] text-[#0D9488]">
              <HeartHandshake className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="text-base font-bold text-[#1E1633]">
              3. Explore benefit scenarios
            </h3>
            <p className="text-sm leading-relaxed text-[#5B526B]">
              Test hypothetical lump-sum or monthly-support amounts to see how
              many months of replacement care they could cover.
            </p>
          </Card>
        </div>
      </section>

      <DisclaimerBanner />
    </div>
  );
}
