import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CalendarDays,
  Clock,
  Edit3,
  IndianRupee,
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
        <div className="h-8 w-64 animate-pulse rounded-lg bg-[#E6E0EE]" />
        <div className="grid gap-4 sm:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="space-y-3">
              <div className="h-4 w-28 animate-pulse rounded bg-[#E6E0EE]" />
              <div className="h-9 w-36 animate-pulse rounded bg-[#E6E0EE]" />
              <div className="h-3 w-40 animate-pulse rounded bg-[#F1ECF8]" />
            </Card>
          ))}
        </div>
        <Card className="h-72 animate-pulse bg-[#F5F1FA]" />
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
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                Retry
              </Button>
            </div>
          }
        >
          {calculationError}
        </Alert>
        <Button variant="ghost" onClick={() => setCurrentStep('care-mapper')}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Care Mapper
        </Button>
      </div>
    );
  }

  if (!calculationResult || calculationResult.activity_count === 0) {
    return (
      <Card className="mx-auto max-w-xl text-center space-y-4" padding="lg">
        <h1 className="text-xl font-bold text-[#1E1633]">
          No care estimate calculated yet
        </h1>
        <p className="text-sm text-[#5B526B]">
          {activities.length === 0
            ? 'Add at least one caregiving activity in the Care Mapper to generate a replacement-cost estimate.'
            : 'Click below to calculate your replacement-cost estimate from the Care Mapper.'}
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Button variant="outline" onClick={() => setCurrentStep('care-mapper')}>
            <Edit3 className="h-4 w-4" aria-hidden="true" />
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
    color: CARE_CATEGORIES[item.category]?.color ?? '#3B1F5E',
    value: item[periodView],
  }));

  const periodLabel =
    periodView === 'daily'
      ? 'Daily'
      : periodView === 'monthly'
        ? `Monthly (${period_assumptions.monthly_days} days)`
        : `Annual (${period_assumptions.annual_days} days)`;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#C81E6E]">
            Step 3 of 4
          </p>
          <h1 className="text-2xl font-bold text-[#1E1633] sm:text-3xl">
            Replacement-cost impact dashboard
          </h1>
          <p className="mt-1 text-sm text-[#5B526B]">
            Estimated practical cost of arranging replacement care for{' '}
            <span className="font-semibold text-[#1E1633]">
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
            <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
            Edit care plan
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => runCalculation()}
            aria-label="Recalculate replacement cost"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Recalculate
          </Button>
        </div>
      </div>

      {/* Primary Metric Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="border-l-4 border-l-[#3B1F5E]">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-[#5B526B]">
            <span>Daily Estimate</span>
            <IndianRupee className="h-4 w-4 text-[#3B1F5E]" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#1E1633] sm:text-3xl">
            {formatINR(totals.daily)}
          </p>
          <p className="mt-1 text-xs text-[#5B526B]">Per day (1 day)</p>
        </Card>

        <Card className="border-l-4 border-l-[#C81E6E] bg-[#FDF9FC]">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-[#A01556]">
            <span>Monthly Estimate</span>
            <Calendar className="h-4 w-4 text-[#C81E6E]" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#1E1633] sm:text-3xl">
            {formatINR(totals.monthly)}
          </p>
          <p className="mt-1 text-xs text-[#5B526B]">
            {period_assumptions.monthly_days}-day planning basis
          </p>
        </Card>

        <Card className="border-l-4 border-l-[#0D9488]">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-[#0B7369]">
            <span>Annual Estimate</span>
            <CalendarDays className="h-4 w-4 text-[#0D9488]" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#1E1633] sm:text-3xl">
            {formatINR(totals.annual)}
          </p>
          <p className="mt-1 text-xs text-[#5B526B]">
            {period_assumptions.annual_days}-day planning basis
          </p>
        </Card>

        <Card className="border-l-4 border-l-[#D97706]">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-[#92400E]">
            <span>Care Hours Mapped</span>
            <Clock className="h-4 w-4 text-[#D97706]" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#1E1633] sm:text-3xl">
            {Number.isInteger(total_hours_per_day)
              ? total_hours_per_day
              : Number(total_hours_per_day.toFixed(2))}{' '}
            hrs
          </p>
          <p className="mt-1 text-xs text-[#5B526B]">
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
              <h2 className="text-lg font-bold text-[#1E1633]">
                Category-wise replacement cost
              </h2>
              <p className="text-xs text-[#5B526B]">
                Showing {periodLabel} values from calculation engine
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div
                role="group"
                aria-label="Select period"
                className="inline-flex rounded-lg border border-[#E6E0EE] bg-[#F7F4FB] p-0.5 text-xs"
              >
                {(['daily', 'monthly', 'annual'] as PeriodView[]).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPeriodView(p)}
                    className={`rounded-md px-2.5 py-1 font-medium capitalize transition-colors ${
                      periodView === p
                        ? 'bg-white text-[#3B1F5E] shadow-xs'
                        : 'text-[#5B526B] hover:text-[#1E1633]'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>

              <div
                role="group"
                aria-label="Select chart type"
                className="inline-flex rounded-lg border border-[#E6E0EE] bg-[#F7F4FB] p-0.5 text-xs"
              >
                <button
                  type="button"
                  onClick={() => setChartView('bar')}
                  className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                    chartView === 'bar'
                      ? 'bg-white text-[#3B1F5E] shadow-xs'
                      : 'text-[#5B526B] hover:text-[#1E1633]'
                  }`}
                >
                  Bar
                </button>
                <button
                  type="button"
                  onClick={() => setChartView('donut')}
                  className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                    chartView === 'donut'
                      ? 'bg-white text-[#3B1F5E] shadow-xs'
                      : 'text-[#5B526B] hover:text-[#1E1633]'
                  }`}
                >
                  Donut
                </button>
              </div>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              {chartView === 'bar' ? (
                <BarChart
                  data={chartData}
                  margin={{ top: 10, right: 16, left: 8, bottom: 8 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#EDE8F5" />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: '#4B3F63', fontSize: 12 }}
                    axisLine={{ stroke: '#D5CCE3' }}
                  />
                  <YAxis
                    tick={{ fill: '#4B3F63', fontSize: 12 }}
                    axisLine={{ stroke: '#D5CCE3' }}
                    tickFormatter={(v: number) => `₹${v.toLocaleString('en-IN')}`}
                  />
                  <Tooltip
                    formatter={(value) => [
                      formatINR(Number(value ?? 0)),
                      periodLabel,
                    ]}
                    contentStyle={{
                      borderRadius: '12px',
                      borderColor: '#E6E0EE',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="value" radius={[8, 8, 0, 0]} maxBarSize={64}>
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
                    innerRadius={56}
                    outerRadius={92}
                    paddingAngle={3}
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
                      borderRadius: '12px',
                      borderColor: '#E6E0EE',
                      fontSize: '12px',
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
            <h2 className="text-lg font-bold text-[#1E1633]">
              Category summary
            </h2>
            <p className="text-xs text-[#5B526B]">
              Daily, monthly, and annual totals by care type
            </p>
          </div>

          <div className="divide-y divide-[#E6E0EE]">
            {category_breakdown.map((cat) => (
              <div key={cat.category} className="py-3 space-y-1.5">
                <div className="flex items-center justify-between">
                  <CategoryBadge category={cat.category} />
                  <span className="text-sm font-bold text-[#1E1633]">
                    {formatINR(cat.monthly)}/mo
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs text-[#5B526B]">
                  <span>Daily: {formatINR(cat.daily)}</span>
                  <span>Annual: {formatINR(cat.annual)}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-xl bg-[#F7F4FB] p-3.5 text-xs text-[#4B3F63] space-y-1">
            <p className="font-semibold text-[#1E1633]">Period assumptions</p>
            <p>
              Monthly estimates multiply daily costs by{' '}
              <strong>{period_assumptions.monthly_days} days</strong>; annual
              estimates multiply by{' '}
              <strong>{period_assumptions.annual_days} days</strong>.
            </p>
          </div>
        </Card>
      </div>

      {/* Activity-wise breakdown table */}
      <Card className="space-y-4">
        <div>
          <h2 className="text-lg font-bold text-[#1E1633]">
            Activity-wise breakdown
          </h2>
          <p className="text-xs text-[#5B526B]">
            Each row reflects the hours and hourly rate entered in your care plan.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead>
              <tr className="border-b border-[#E6E0EE] text-xs font-semibold uppercase tracking-wide text-[#5B526B]">
                <th className="pb-3 pr-4">Category</th>
                <th className="pb-3 pr-4">Activity</th>
                <th className="pb-3 pr-4 text-right">Hours/day</th>
                <th className="pb-3 pr-4 text-right">Rate/hr</th>
                <th className="pb-3 pr-4 text-right">Daily</th>
                <th className="pb-3 pr-4 text-right">Monthly</th>
                <th className="pb-3 text-right">Annual</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0ECF6]">
              {activity_breakdown.map((row) => (
                <tr key={row.activity_id} className="hover:bg-[#FAF8FC]">
                  <td className="py-3 pr-4">
                    <CategoryBadge category={row.category} />
                  </td>
                  <td className="py-3 pr-4 font-medium text-[#1E1633] max-w-[220px] truncate">
                    {row.label}
                  </td>
                  <td className="py-3 pr-4 text-right text-[#4B3F63]">
                    {row.hours_per_day}
                  </td>
                  <td className="py-3 pr-4 text-right text-[#4B3F63]">
                    {formatINR(row.rate_per_hour)}
                  </td>
                  <td className="py-3 pr-4 text-right font-semibold text-[#1E1633]">
                    {formatINR(row.daily)}
                  </td>
                  <td className="py-3 pr-4 text-right font-semibold text-[#1E1633]">
                    {formatINR(row.monthly)}
                  </td>
                  <td className="py-3 text-right font-semibold text-[#1E1633]">
                    {formatINR(row.annual)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-[#D5CCE3] bg-[#F7F4FB] font-bold text-[#1E1633]">
                <td className="py-3 pl-2 pr-4" colSpan={2}>
                  Total ({activity_count}{' '}
                  {activity_count === 1 ? 'activity' : 'activities'})
                </td>
                <td className="py-3 pr-4 text-right">{total_hours_per_day}</td>
                <td className="py-3 pr-4 text-right text-[#5B526B]">—</td>
                <td className="py-3 pr-4 text-right">{formatINR(totals.daily)}</td>
                <td className="py-3 pr-4 text-right">
                  {formatINR(totals.monthly)}
                </td>
                <td className="py-3 pr-2 text-right">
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
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Edit care plan
        </Button>

        <Button
          size="lg"
          variant="secondary"
          onClick={() => setCurrentStep('benefit-simulator')}
        >
          Explore benefit scenarios
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}
