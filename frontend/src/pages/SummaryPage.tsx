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
        <h1 className="text-xl font-bold text-[#1E1633]">
          Summary not available yet
        </h1>
        <p className="text-sm text-[#5B526B]">
          Complete your care mapping and calculate replacement costs first.
        </p>
        <Button onClick={() => setCurrentStep('care-mapper')}>
          Go to Care Mapper
        </Button>
      </Card>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#C81E6E]">
            Assessment Summary
          </p>
          <h1 className="text-2xl font-bold text-[#1E1633] sm:text-3xl">
            {household.display_name || 'Household Care Plan'}
          </h1>
          <p className="mt-1 text-sm text-[#5B526B]">
            {household.dependants}{' '}
            {household.dependants === 1 ? 'dependant' : 'dependants'} •{' '}
            {calculationResult.activity_count}{' '}
            {calculationResult.activity_count === 1 ? 'activity' : 'activities'} •{' '}
            {formatHours(calculationResult.total_hours_per_day)}
          </p>
        </div>

        <div className="no-print flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => window.print()}>
            <Printer className="h-4 w-4" aria-hidden="true" />
            Print summary
          </Button>
          <Button variant="ghost" size="sm" onClick={resetAssessment}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            New assessment
          </Button>
        </div>
      </div>

      {household.notes && (
        <Card padding="sm" className="bg-[#FAF8FC]">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#5B526B]">
            Household notes
          </p>
          <p className="mt-1 text-sm text-[#1E1633]">{household.notes}</p>
        </Card>
      )}

      {/* Replacement cost summary */}
      <Card className="print-break-inside-avoid space-y-4">
        <div className="flex items-center justify-between border-b border-[#E6E0EE] pb-3">
          <h2 className="text-lg font-bold text-[#1E1633]">
            Estimated replacement-care costs
          </h2>
          <span className="text-xs text-[#5B526B]">
            {calculationResult.period_assumptions.monthly_days}-day month •{' '}
            {calculationResult.period_assumptions.annual_days}-day year
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl bg-[#F3EEF9] p-4">
            <div className="text-xs font-semibold text-[#3B1F5E]">Daily</div>
            <div className="mt-1 text-2xl font-extrabold text-[#1E1633]">
              {formatINR(calculationResult.totals.daily)}
            </div>
          </div>
          <div className="rounded-xl bg-[#FCECF3] p-4">
            <div className="text-xs font-semibold text-[#A01556]">Monthly</div>
            <div className="mt-1 text-2xl font-extrabold text-[#1E1633]">
              {formatINR(calculationResult.totals.monthly)}
            </div>
          </div>
          <div className="rounded-xl bg-[#E8F7F5] p-4">
            <div className="text-xs font-semibold text-[#0B7369]">Annual</div>
            <div className="mt-1 text-2xl font-extrabold text-[#1E1633]">
              {formatINR(calculationResult.totals.annual)}
            </div>
          </div>
        </div>

        <div className="divide-y divide-[#F0ECF6]">
          {calculationResult.category_breakdown.map((cat) => (
            <div
              key={cat.category}
              className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm"
            >
              <CategoryBadge category={cat.category} />
              <div className="flex gap-4 text-xs sm:text-sm text-[#4B3F63]">
                <span>{formatINR(cat.daily)}/day</span>
                <span className="font-semibold text-[#1E1633]">
                  {formatINR(cat.monthly)}/mo
                </span>
                <span>{formatINR(cat.annual)}/yr</span>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Hypothetical Benefit Scenario */}
      <Card className="print-break-inside-avoid space-y-3">
        <h2 className="text-lg font-bold text-[#1E1633]">
          Selected hypothetical benefit scenario
        </h2>
        {selectedScenario ? (
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <div className="text-xs text-[#5B526B]">Hypothetical amount</div>
              <div className="text-xl font-bold text-[#1E1633]">
                {formatINR(selectedScenario.benefit_amount)}
              </div>
            </div>
            <div>
              <div className="text-xs text-[#5B526B]">Payment structure</div>
              <div className="text-base font-semibold text-[#1E1633]">
                {selectedScenario.payment_style === 'lump_sum'
                  ? 'Lump sum'
                  : 'Monthly support'}
              </div>
            </div>
            <div>
              <div className="text-xs text-[#5B526B]">
                Estimated care coverage
              </div>
              <div className="text-xl font-bold text-[#0B7369]">
                {formatCoverageMonths(
                  selectedScenario.estimated_coverage_months,
                )}
              </div>
            </div>
          </div>
        ) : (
          <p className="text-sm text-[#5B526B]">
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
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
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
