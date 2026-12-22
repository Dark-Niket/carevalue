import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Edit3,
  RefreshCw,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Alert } from '../components/ui/Alert';
import { CategoryBadge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { DisclaimerBanner } from '../components/ui/DisclaimerBanner';
import { useCareWeave } from '../context/CareWeaveContext';
import { CARE_CATEGORIES } from '../data/sampleData';
import { formatHours, formatINR } from '../utils/format';

type ChartView = 'bar' | 'donut';
type PeriodView = 'monthly' | 'daily' | 'annual';

export function ImpactDashboardPage() {
  const {
    household,
    activities,
    calculationResult,
    isCalculating,
    calculationError,
    isNetworkFailure,
    setUseMockApi,
    runCalculation,
    setCurrentStep,
  } = useCareWeave();

  const [chartView, setChartView] = useState<ChartView>('bar');
  const [periodView, setPeriodView] = useState<PeriodView>('monthly');

  if (isCalculating) {
    return (
      <div className="space-y-6" aria-busy="true" aria-live="polite">
        <div className="h-8 w-64 rounded-lg bg-[#efe9df]" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="space-y-3">
              <div className="h-4 w-24 rounded bg-[#efe9df]" />
              <div className="h-8 w-32 rounded bg-[#efe9df]" />
              <div className="h-3 w-36 rounded bg-[#efe9df]/70" />
            </Card>
          ))}
        </div>
        <Card className="h-72 bg-[#efe9df]/50" />
      </div>
    );
  }

  if (calculationError) {
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <Alert
          variant="error"
          title="Unable to load replacement-cost calculation"
          action={
            <div className="flex flex-wrap gap-2">
              {isNetworkFailure && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setUseMockApi(true);
                    runCalculation({ useMock: true });
                  }}
                >
                  Switch to Demo API
                </Button>
              )}
              <Button size="sm" variant="secondary" onClick={() => runCalculation()}>
                <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                Retry
              </Button>
            </div>
          }
        >
          {calculationError}
        </Alert>
        <Button variant="ghost" onClick={() => setCurrentStep('care-mapper')}>
          <ArrowLeft className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
          Back to Care Mapper
        </Button>
      </div>
    );
  }

  if (!calculationResult || calculationResult.activity_count === 0) {
    return (
      <Card className="mx-auto max-w-xl text-center space-y-4" padding="lg">
        <h1 className="text-xl font-medium text-[#1f1b16]">
          No care estimate calculated yet
        </h1>
        <p className="text-sm text-[#5e554a]">
          {activities.length === 0
            ? 'Add at least one caregiving activity in the Care Mapper to generate a replacement-cost estimate.'
            : 'Click below to calculate your replacement-cost estimate from the Care Mapper.'}
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Button variant="outline" onClick={() => setCurrentStep('care-mapper')}>
            <Edit3 className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            Edit care plan
          </Button>
          {activities.length > 0 && (
            <Button onClick={() => runCalculation()}>Calculate now</Button>
          )}
        </div>
      </Card>
    );
  }

  const {
    totals,
    period_assumptions,
    category_breakdown,
    activity_breakdown,
    total_hours_per_day,
    activity_count,
    disclaimer,
  } = calculationResult;

  const chartData = category_breakdown.map((item) => ({
    ...item,
    color: CARE_CATEGORIES[item.category]?.color ?? '#3b1f5e',
    value: item[periodView],
  }));

  const periodLabel =
    periodView === 'daily'
      ? 'Daily'
      : periodView === 'monthly'
        ? `Monthly (${period_assumptions.monthly_days} days)`
        : `Annual (${period_assumptions.annual_days} days)`;

  return (
    <div className="space-y-6 animate-cw-enter">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono-tabular text-xs text-[#7b7266]">
            Step 3 of 4
          </p>
          <h1 className="mt-1 text-[28px] leading-[1.15] font-medium text-[#1f1b16] sm:text-[32px]">
            Replacement-cost impact dashboard
          </h1>
          <p className="mt-1.5 text-sm text-[#5e554a]">
            Estimated practical cost of arranging replacement care for{' '}
            <span className="font-medium text-[#1f1b16]">
              {household.display_name || 'your household'}
            </span>{' '}
            ({activity_count}{' '}
            {activity_count === 1 ? 'activity' : 'activities'},{' '}
            {formatHours(total_hours_per_day)}).
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentStep('care-mapper')}
          >
            <Edit3 className="h-3.5 w-3.5 text-[#5e554a]" strokeWidth={1.5} aria-hidden="true" />
            Edit care plan
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => runCalculation()}
            aria-label="Recalculate replacement cost"
          >
            <RefreshCw className="h-3.5 w-3.5 text-[#5e554a]" strokeWidth={1.5} aria-hidden="true" />
            Recalculate
          </Button>
        </div>
      </div>

      {/* Primary Metric Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <p className="text-xs text-[#7b7266]">Daily estimate</p>
          <p className="font-mono-tabular mt-2 text-[28px] leading-none font-medium text-[#1f1b16]">
            {formatINR(totals.daily)}
          </p>
          <p className="mt-2 text-xs text-[#7b7266]">Per day (1 day)</p>
        </Card>

        <Card className="border-[#3b1f5e]/25 bg-[#f0ebf5]/40">
          <p className="text-xs font-medium text-[#3b1f5e]">Monthly estimate</p>
          <p className="font-mono-tabular mt-2 text-[28px] leading-none font-medium text-[#1f1b16]">
            {formatINR(totals.monthly)}
          </p>
          <p className="mt-2 text-xs text-[#5e554a]">
            {period_assumptions.monthly_days}-day planning basis
          </p>
        </Card>

        <Card>
          <p className="text-xs text-[#7b7266]">Annual estimate</p>
          <p className="font-mono-tabular mt-2 text-[28px] leading-none font-medium text-[#1f1b16]">
            {formatINR(totals.annual)}
          </p>
          <p className="mt-2 text-xs text-[#7b7266]">
            {period_assumptions.annual_days}-day planning basis
          </p>
        </Card>

        <Card>
          <p className="text-xs text-[#7b7266]">Care hours mapped</p>
          <p className="font-mono-tabular mt-2 text-[28px] leading-none font-medium text-[#1f1b16]">
            {Number.isInteger(total_hours_per_day)
              ? total_hours_per_day
              : Number(total_hours_per_day.toFixed(2))}{' '}
            hrs
          </p>
          <p className="mt-2 text-xs text-[#7b7266]">
            Across {activity_count}{' '}
            {activity_count === 1 ? 'activity' : 'activities'}/day
          </p>
        </Card>
      </div>

      {/* Category Chart & Breakdown */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-medium text-[#1f1b16]">
                Category-wise replacement cost
              </h2>
              <p className="text-xs text-[#7b7266]">
                Showing {periodLabel} values from calculation engine
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div
                role="group"
                aria-label="Select period"
                className="inline-flex rounded-lg border border-[#1f1b16]/10 bg-[#efe9df]/70 p-0.5 text-xs"
              >
                {(['daily', 'monthly', 'annual'] as PeriodView[]).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPeriodView(p)}
                    className={`rounded-md px-2.5 py-1 font-medium capitalize transition-colors duration-150 ${
                      periodView === p
                        ? 'bg-[#fdfbf7] text-[#1f1b16] shadow-[0_1px_2px_rgba(31,27,22,0.06)]'
                        : 'text-[#5e554a] hover:text-[#1f1b16]'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>

              <div
                role="group"
                aria-label="Select chart type"
                className="inline-flex rounded-lg border border-[#1f1b16]/10 bg-[#efe9df]/70 p-0.5 text-xs"
              >
                <button
                  type="button"
                  onClick={() => setChartView('bar')}
                  className={`rounded-md px-2.5 py-1 font-medium transition-colors duration-150 ${
                    chartView === 'bar'
                      ? 'bg-[#fdfbf7] text-[#1f1b16] shadow-[0_1px_2px_rgba(31,27,22,0.06)]'
                      : 'text-[#5e554a] hover:text-[#1f1b16]'
                  }`}
                >
                  Bar
                </button>
                <button
                  type="button"
                  onClick={() => setChartView('donut')}
                  className={`rounded-md px-2.5 py-1 font-medium transition-colors duration-150 ${
                    chartView === 'donut'
                      ? 'bg-[#fdfbf7] text-[#1f1b16] shadow-[0_1px_2px_rgba(31,27,22,0.06)]'
                      : 'text-[#5e554a] hover:text-[#1f1b16]'
                  }`}
                >
                  Donut
                </button>
              </div>
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              {chartView === 'bar' ? (
                <BarChart
                  data={chartData}
                  margin={{ top: 12, right: 16, left: 8, bottom: 8 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5dfd5" vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: '#7b7266', fontSize: 12, fontFamily: 'IBM Plex Sans, sans-serif' }}
                    axisLine={{ stroke: 'rgba(31,27,22,0.12)' }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: '#7b7266', fontSize: 11, fontFamily: 'IBM Plex Mono, monospace' }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v: number) => `₹${v.toLocaleString('en-IN')}`}
                  />
                  <Tooltip
                    formatter={(value) => [
                      formatINR(Number(value ?? 0)),
                      periodLabel,
                    ]}
                    contentStyle={{
                      backgroundColor: '#fdfbf7',
                      borderRadius: '10px',
                      borderColor: 'rgba(31,27,22,0.12)',
                      fontSize: '12px',
                      color: '#1f1b16',
                    }}
                  />
                  <Bar dataKey="value" radius={[6, 6, 0, 0]} maxBarSize={56}>
                    {chartData.map((entry) => (
                      <Cell key={entry.category} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              ) : (
                <PieChart>
                  <Pie
                    data={chartData}
                    dataKey="value"
                    nameKey="label"
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={96}
                    paddingAngle={2}
                  >
                    {chartData.map((entry) => (
                      <Cell key={entry.category} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) => [
                      formatINR(Number(value ?? 0)),
                      periodLabel,
                    ]}
                    contentStyle={{
                      backgroundColor: '#fdfbf7',
                      borderRadius: '10px',
                      borderColor: 'rgba(31,27,22,0.12)',
                      fontSize: '12px',
                      color: '#1f1b16',
                    }}
                  />
                </PieChart>
              )}
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Category breakdown summary table */}
        <Card className="lg:col-span-5 space-y-4">
          <div>
            <h2 className="text-base font-medium text-[#1f1b16]">
              Category summary
            </h2>
            <p className="text-xs text-[#7b7266]">
              Daily, monthly, and annual totals by care type
            </p>
          </div>

          <div className="divide-y divide-[#1f1b16]/8">
            {category_breakdown.map((cat) => (
              <div key={cat.category} className="py-3 space-y-1.5">
                <div className="flex items-center justify-between">
                  <CategoryBadge category={cat.category} />
                  <span className="font-mono-tabular text-sm font-medium text-[#1f1b16]">
                    {formatINR(cat.monthly)}/mo
                  </span>
                </div>
                <div className="font-mono-tabular flex items-center justify-between text-xs text-[#7b7266]">
                  <span>Daily: {formatINR(cat.daily)}</span>
                  <span>Annual: {formatINR(cat.annual)}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-[#1f1b16]/8 bg-[#efe9df]/55 p-3.5 text-xs text-[#5e554a] space-y-1">
            <p className="font-medium text-[#1f1b16]">Period assumptions</p>
            <p>
              Monthly estimates multiply daily costs by{' '}
              <span className="font-mono-tabular font-medium text-[#1f1b16]">
                {period_assumptions.monthly_days} days
              </span>
              ; annual estimates multiply by{' '}
              <span className="font-mono-tabular font-medium text-[#1f1b16]">
                {period_assumptions.annual_days} days
              </span>
              .
            </p>
          </div>
        </Card>
      </div>

      {/* Activity-wise breakdown table */}
      <Card className="space-y-4">
        <div>
          <h2 className="text-base font-medium text-[#1f1b16]">
            Activity-wise breakdown
          </h2>
          <p className="text-xs text-[#7b7266]">
            Each row reflects the hours and hourly rate entered in your care plan.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead>
              <tr className="border-b border-[#1f1b16]/12 text-xs font-medium text-[#7b7266]">
                <th className="pb-3 pr-4 font-medium">Category</th>
                <th className="pb-3 pr-4 font-medium">Activity</th>
                <th className="pb-3 pr-4 text-right font-medium">Hours/day</th>
                <th className="pb-3 pr-4 text-right font-medium">Rate/hr</th>
                <th className="pb-3 pr-4 text-right font-medium">Daily</th>
                <th className="pb-3 pr-4 text-right font-medium">Monthly</th>
                <th className="pb-3 text-right font-medium">Annual</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1f1b16]/8">
              {activity_breakdown.map((row) => (
                <tr key={row.activity_id} className="hover:bg-[#efe9df]/35">
                  <td className="py-3 pr-4">
                    <CategoryBadge category={row.category} />
                  </td>
                  <td className="py-3 pr-4 font-medium text-[#1f1b16] max-w-[220px] truncate">
                    {row.label}
                  </td>
                  <td className="font-mono-tabular py-3 pr-4 text-right text-[#5e554a]">
                    {row.hours_per_day}
                  </td>
                  <td className="font-mono-tabular py-3 pr-4 text-right text-[#5e554a]">
                    {formatINR(row.rate_per_hour)}
                  </td>
                  <td className="font-mono-tabular py-3 pr-4 text-right font-medium text-[#1f1b16]">
                    {formatINR(row.daily)}
                  </td>
                  <td className="font-mono-tabular py-3 pr-4 text-right font-medium text-[#1f1b16]">
                    {formatINR(row.monthly)}
                  </td>
                  <td className="font-mono-tabular py-3 text-right font-medium text-[#1f1b16]">
                    {formatINR(row.annual)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-[#1f1b16]/15 bg-[#efe9df]/55 font-medium text-[#1f1b16]">
                <td className="py-3 pl-2 pr-4" colSpan={2}>
                  Total ({activity_count}{' '}
                  {activity_count === 1 ? 'activity' : 'activities'})
                </td>
                <td className="font-mono-tabular py-3 pr-4 text-right">
                  {total_hours_per_day}
                </td>
                <td className="font-mono-tabular py-3 pr-4 text-right text-[#7b7266]">
                  —
                </td>
                <td className="font-mono-tabular py-3 pr-4 text-right">
                  {formatINR(totals.daily)}
                </td>
                <td className="font-mono-tabular py-3 pr-4 text-right">
                  {formatINR(totals.monthly)}
                </td>
                <td className="font-mono-tabular py-3 pr-2 text-right">
                  {formatINR(totals.annual)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </Card>

      <Alert variant="info" title="About these estimates">
        {disclaimer}
      </Alert>

      <DisclaimerBanner compact />

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <Button variant="ghost" onClick={() => setCurrentStep('care-mapper')}>
          <ArrowLeft className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
          Edit care plan
        </Button>

        <Button
          size="lg"
          variant="primary"
          onClick={() => setCurrentStep('benefit-simulator')}
        >
          Explore benefit scenarios
          <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}
