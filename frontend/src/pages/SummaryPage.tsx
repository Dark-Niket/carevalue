import { ArrowLeft, Printer, RotateCcw } from 'lucide-react';
import { CategoryBadge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { DisclaimerBanner } from '../components/ui/DisclaimerBanner';
import { useCareWeave } from '../context/CareWeaveContext';
import { formatCoverageMonths, formatHours, formatINR } from '../utils/format';

export function SummaryPage() {
  const {
    household,
    calculationResult,
    selectedScenario,
    setCurrentStep,
    resetAssessment,
  } = useCareWeave();

  if (!calculationResult) {
    return (
      <Card className="mx-auto max-w-xl text-center space-y-4" padding="lg">
        <h1 className="text-xl font-medium text-[#1f1b16]">
          Summary not available yet
        </h1>
        <p className="text-sm text-[#5e554a]">
          Complete your care mapping and calculate replacement costs first.
        </p>
        <Button onClick={() => setCurrentStep('care-mapper')}>
          Go to Care Mapper
        </Button>
      </Card>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 animate-cw-enter">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-mono-tabular text-xs text-[#7b7266]">
            Assessment summary
          </p>
          <h1 className="mt-1 text-[28px] leading-[1.15] font-medium text-[#1f1b16] sm:text-[32px]">
            {household.display_name || 'Household Care Plan'}
          </h1>
          <p className="font-mono-tabular mt-1.5 text-xs text-[#5e554a]">
            {household.dependants}{' '}
            {household.dependants === 1 ? 'dependant' : 'dependants'} ·{' '}
            {calculationResult.activity_count}{' '}
            {calculationResult.activity_count === 1 ? 'activity' : 'activities'} ·{' '}
            {formatHours(calculationResult.total_hours_per_day)}
          </p>
        </div>

        <div className="no-print flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => window.print()}>
            <Printer className="h-4 w-4 text-[#5e554a]" strokeWidth={1.5} aria-hidden="true" />
            Print summary
          </Button>
          <Button variant="ghost" size="sm" onClick={resetAssessment}>
            <RotateCcw className="h-4 w-4 text-[#5e554a]" strokeWidth={1.5} aria-hidden="true" />
            New assessment
          </Button>
        </div>
      </div>

      {household.notes && (
        <Card padding="sm" className="bg-[#efe9df]/50">
          <p className="text-xs font-medium text-[#7b7266]">Household notes</p>
          <p className="mt-1 text-sm text-[#1f1b16]">{household.notes}</p>
        </Card>
      )}

      {/* Replacement cost summary */}
      <Card className="print-break-inside-avoid space-y-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#1f1b16]/8 pb-3">
          <h2 className="text-base font-medium text-[#1f1b16]">
            Estimated replacement-care costs
          </h2>
          <span className="font-mono-tabular text-xs text-[#7b7266]">
            {calculationResult.period_assumptions.monthly_days}-day month ·{' '}
            {calculationResult.period_assumptions.annual_days}-day year
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-[#1f1b16]/8 bg-[#f7f4ee] p-4">
            <div className="text-xs text-[#7b7266]">Daily</div>
            <div className="font-mono-tabular mt-1.5 text-2xl font-medium text-[#1f1b16]">
              {formatINR(calculationResult.totals.daily)}
            </div>
          </div>
          <div className="rounded-xl border border-[#3b1f5e]/20 bg-[#f0ebf5]/60 p-4">
            <div className="text-xs font-medium text-[#3b1f5e]">Monthly</div>
            <div className="font-mono-tabular mt-1.5 text-2xl font-medium text-[#1f1b16]">
              {formatINR(calculationResult.totals.monthly)}
            </div>
          </div>
          <div className="rounded-xl border border-[#1f1b16]/8 bg-[#f7f4ee] p-4">
            <div className="text-xs text-[#7b7266]">Annual</div>
            <div className="font-mono-tabular mt-1.5 text-2xl font-medium text-[#1f1b16]">
              {formatINR(calculationResult.totals.annual)}
            </div>
          </div>
        </div>

        <div className="divide-y divide-[#1f1b16]/8">
          {calculationResult.category_breakdown.map((cat) => (
            <div
              key={cat.category}
              className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
            >
              <CategoryBadge category={cat.category} />
              <div className="font-mono-tabular flex gap-5 text-xs sm:text-[13px] text-[#5e554a]">
                <span>{formatINR(cat.daily)}/day</span>
                <span className="font-medium text-[#1f1b16]">
                  {formatINR(cat.monthly)}/mo
                </span>
                <span>{formatINR(cat.annual)}/yr</span>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Hypothetical Benefit Scenario */}
      <Card className="print-break-inside-avoid space-y-4">
        <h2 className="text-base font-medium text-[#1f1b16]">
          Selected hypothetical benefit scenario
        </h2>
        {selectedScenario ? (
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <div className="text-xs text-[#7b7266]">Hypothetical amount</div>
              <div className="font-mono-tabular mt-1 text-xl font-medium text-[#1f1b16]">
                {formatINR(selectedScenario.benefit_amount)}
              </div>
            </div>
            <div>
              <div className="text-xs text-[#7b7266]">Payment structure</div>
              <div className="mt-1 text-base font-medium text-[#1f1b16]">
                {selectedScenario.payment_style === 'lump_sum'
                  ? 'Lump sum'
                  : 'Monthly support'}
              </div>
            </div>
            <div>
              <div className="text-xs text-[#7b7266]">
                Estimated care coverage
              </div>
              <div className="font-mono-tabular mt-1 text-xl font-medium text-[#3b1f5e]">
                {formatCoverageMonths(
                  selectedScenario.estimated_coverage_months,
                )}
              </div>
            </div>
          </div>
        ) : (
          <p className="text-sm text-[#5e554a]">
            No benefit scenario selected yet. You can explore hypothetical
            coverage durations in the Benefit Simulator.
          </p>
        )}
      </Card>

      <DisclaimerBanner />

      <div className="no-print flex flex-wrap items-center justify-between gap-3 pt-1">
        <Button
          variant="ghost"
          onClick={() => setCurrentStep('benefit-simulator')}
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
          Back to Benefit Simulator
        </Button>

        <Button
          variant="outline"
          onClick={() => setCurrentStep('care-mapper')}
        >
          Edit care plan
        </Button>
      </div>
    </div>
  );
}
