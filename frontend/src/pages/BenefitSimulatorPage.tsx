import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CalendarClock,
  Info,
  RefreshCw,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Alert } from '../components/ui/Alert';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { DisclaimerBanner } from '../components/ui/DisclaimerBanner';
import { useCareWeave } from '../context/CareWeaveContext';
import { ILLUSTRATIVE_BENEFIT_AMOUNTS } from '../data/sampleData';
import { ApiClientError, simulateBenefitScenario } from '../services/api';
import type {
  BenefitScenarioResponse,
  PaymentStyle,
} from '../types/careweave';
import { formatCoverageMonths, formatINR } from '../utils/format';

export function BenefitSimulatorPage() {
  const {
    calculationResult,
    useMockApi,
    setUseMockApi,
    selectedScenario,
    setSelectedScenario,
    setCurrentStep,
  } = useCareWeave();

  const monthlyCost = calculationResult?.totals.monthly ?? 0;

  const [benefitAmountInput, setBenefitAmountInput] = useState<string>('500000');
  const [paymentStyle, setPaymentStyle] = useState<PaymentStyle>('lump_sum');
  const [monthlySupportInput, setMonthlySupportInput] = useState<string>(
    String(Math.round(monthlyCost || 25000)),
  );
  const [horizonMonths, setHorizonMonths] = useState<number>(6);

  const [amountError, setAmountError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [isNetworkErr, setIsNetworkErr] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [comparisonResults, setComparisonResults] = useState<
    BenefitScenarioResponse[]
  >([]);

  const runScenarios = useCallback(
    async (
      customAmount: number,
      style: PaymentStyle,
      monthlySupportVal?: number,
    ) => {
      setIsLoading(true);
      setApiError(null);
      setIsNetworkErr(false);

      try {
        const mainResult = await simulateBenefitScenario(
          {
            estimated_monthly_replacement_cost: monthlyCost,
            benefit_amount: customAmount,
            payment_style: style,
            monthly_support_amount:
              style === 'monthly_support' ? monthlySupportVal : undefined,
          },
          { useMock: useMockApi },
        );

        const uniqueComparisonAmounts = Array.from(
          new Set([...ILLUSTRATIVE_BENEFIT_AMOUNTS, customAmount]),
        ).sort((a, b) => a - b);

        const comparisons = await Promise.all(
          uniqueComparisonAmounts.map((amt) =>
            simulateBenefitScenario(
              {
                estimated_monthly_replacement_cost: monthlyCost,
                benefit_amount: amt,
                payment_style: style,
                monthly_support_amount:
                  style === 'monthly_support' ? monthlySupportVal : undefined,
              },
              { useMock: useMockApi },
            ),
          ),
        );

        setSelectedScenario(mainResult);
        setComparisonResults(comparisons);
      } catch (err) {
        if (err instanceof ApiClientError) {
          setApiError(err.message);
          setIsNetworkErr(err.isNetworkError);
        } else if (err instanceof Error) {
          setApiError(err.message);
        } else {
          setApiError('Unable to simulate benefit scenarios.');
        }
      } finally {
        setIsLoading(false);
      }
    },
    [monthlyCost, setSelectedScenario, useMockApi],
  );

  useEffect(() => {
    const initialAmt = Number(benefitAmountInput);
    if (Number.isFinite(initialAmt) && initialAmt > 0) {
      runScenarios(initialAmt, paymentStyle, Number(monthlySupportInput));
    }
    // Run on mount or when monthlyCost / API mode changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [monthlyCost, useMockApi]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = Number(benefitAmountInput);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setAmountError('Please enter a hypothetical benefit amount greater than ₹0.');
      return;
    }

    let parsedSupport: number | undefined;
    if (paymentStyle === 'monthly_support') {
      parsedSupport = Number(monthlySupportInput);
      if (!Number.isFinite(parsedSupport) || parsedSupport <= 0) {
        setAmountError('Monthly support amount must be greater than ₹0.');
        return;
      }
    }

    setAmountError(null);
    runScenarios(parsedAmount, paymentStyle, parsedSupport);
  };

  const handleQuickAmount = (amt: number) => {
    setBenefitAmountInput(String(amt));
    setAmountError(null);
    runScenarios(
      amt,
      paymentStyle,
      paymentStyle === 'monthly_support' ? Number(monthlySupportInput) : undefined,
    );
  };

  const activeMonthlyBurn =
    paymentStyle === 'monthly_support'
      ? Number(monthlySupportInput) || monthlyCost
      : monthlyCost;

  const remainingAfterHorizon =
    selectedScenario && activeMonthlyBurn > 0
      ? Math.max(
          0,
          selectedScenario.benefit_amount - activeMonthlyBurn * horizonMonths,
        )
      : null;

  const chartData = comparisonResults.map((item) => ({
    label: formatINR(item.benefit_amount),
    amount: item.benefit_amount,
    months: item.estimated_coverage_months ?? 0,
    isSelected:
      selectedScenario?.benefit_amount === item.benefit_amount,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#C81E6E]">
            Step 4 of 4
          </p>
          <h1 className="text-2xl font-bold text-[#1E1633] sm:text-3xl">
            Benefit design simulator
          </h1>
          <p className="mt-1 text-sm text-[#5B526B]">
            Explore how hypothetical benefit amounts compare against your
            estimated monthly replacement cost of{' '}
            <strong className="text-[#1E1633]">
              {formatINR(monthlyCost)}/month
            </strong>
            .
          </p>
        </div>

        <Badge variant="amber">Hypothetical scenarios only — not a quote</Badge>
      </div>

      {apiError && (
        <Alert
          variant="error"
          title="Simulation error"
          action={
            <div className="flex flex-wrap gap-2">
              {isNetworkErr && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setUseMockApi(true)}
                >
                  Switch to Demo API
                </Button>
              )}
              <Button
                size="sm"
                variant="secondary"
                onClick={() =>
                  runScenarios(
                    Number(benefitAmountInput) || 500000,
                    paymentStyle,
                    Number(monthlySupportInput),
                  )
                }
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                Retry
              </Button>
            </div>
          }
        >
          {apiError}
        </Alert>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Controls */}
        <Card className="lg:col-span-5 h-fit space-y-5">
          <div>
            <h2 className="text-lg font-bold text-[#1E1633]">
              Configure hypothetical scenario
            </h2>
            <p className="text-xs text-[#5B526B]">
              Example amounts are illustrative only, not recommended or approved
              cover.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <span className="block text-xs font-semibold uppercase tracking-wide text-[#5B526B] mb-2">
                Illustrative example amounts
              </span>
              <div className="flex flex-wrap gap-2">
                {ILLUSTRATIVE_BENEFIT_AMOUNTS.map((amt) => {
                  const isActive = Number(benefitAmountInput) === amt;
                  return (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => handleQuickAmount(amt)}
                      className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                        isActive
                          ? 'border-[#3B1F5E] bg-[#3B1F5E] text-white'
                          : 'border-[#D5CCE3] bg-white text-[#1E1633] hover:bg-[#F3EEF9]'
                      }`}
                    >
                      {formatINR(amt)}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="benefit-amount"
                className="block text-sm font-semibold text-[#1E1633]"
              >
                Hypothetical benefit amount (₹)
              </label>
              <input
                id="benefit-amount"
                type="number"
                min="1000"
                step="10000"
                value={benefitAmountInput}
                onChange={(e) => {
                  setBenefitAmountInput(e.target.value);
                  if (amountError) setAmountError(null);
                }}
                className="mt-1.5 w-full rounded-xl border border-[#D5CCE3] bg-white px-3.5 py-2.5 text-sm text-[#1E1633] focus:border-[#3B1F5E] focus:outline-none focus:ring-2 focus:ring-[#3B1F5E]/20"
              />
              {amountError && (
                <p className="mt-1 text-xs text-[#DC2626]">{amountError}</p>
              )}
            </div>

            <div>
              <span className="block text-sm font-semibold text-[#1E1633] mb-1.5">
                Payment structure
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setPaymentStyle('lump_sum');
                    const amt = Number(benefitAmountInput);
                    if (amt > 0) runScenarios(amt, 'lump_sum');
                  }}
                  className={`rounded-xl border px-3 py-2.5 text-left text-xs transition-colors ${
                    paymentStyle === 'lump_sum'
                      ? 'border-[#3B1F5E] bg-[#F3EEF9] text-[#3B1F5E] font-semibold'
                      : 'border-[#D5CCE3] bg-white text-[#4B3F63] hover:bg-[#FAF8FC]'
                  }`}
                >
                  <div className="font-semibold">Lump sum</div>
                  <div className="text-[11px] opacity-80">
                    One-time hypothetical pool
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setPaymentStyle('monthly_support');
                    const amt = Number(benefitAmountInput);
                    const sup = Number(monthlySupportInput) || monthlyCost;
                    if (amt > 0 && sup > 0) {
                      runScenarios(amt, 'monthly_support', sup);
                    }
                  }}
                  className={`rounded-xl border px-3 py-2.5 text-left text-xs transition-colors ${
                    paymentStyle === 'monthly_support'
                      ? 'border-[#3B1F5E] bg-[#F3EEF9] text-[#3B1F5E] font-semibold'
                      : 'border-[#D5CCE3] bg-white text-[#4B3F63] hover:bg-[#FAF8FC]'
                  }`}
                >
                  <div className="font-semibold">Monthly support</div>
                  <div className="text-[11px] opacity-80">
                    Fixed monthly payout
                  </div>
                </button>
              </div>
            </div>

            {paymentStyle === 'monthly_support' && (
              <div>
                <label
                  htmlFor="monthly-support-amount"
                  className="block text-sm font-semibold text-[#1E1633]"
                >
                  Hypothetical monthly support (₹/month)
                </label>
                <input
                  id="monthly-support-amount"
                  type="number"
                  min="500"
                  step="500"
                  value={monthlySupportInput}
                  onChange={(e) => setMonthlySupportInput(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#D5CCE3] bg-white px-3.5 py-2.5 text-sm text-[#1E1633] focus:border-[#3B1F5E] focus:outline-none focus:ring-2 focus:ring-[#3B1F5E]/20"
                />
                <p className="mt-1 text-[11px] text-[#5B526B]">
                  Compare against estimated care cost of {formatINR(monthlyCost)}
                  /month.
                </p>
              </div>
            )}

            <Button
              type="submit"
              variant="secondary"
              className="w-full"
              isLoading={isLoading}
            >
              Simulate coverage duration
            </Button>
          </form>
        </Card>

        {/* Results & comparison */}
        <div className="space-y-6 lg:col-span-7">
          {selectedScenario && (
            <Card className="border-t-4 border-t-[#0D9488] space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wide text-[#0B7369]">
                    Selected hypothetical scenario
                  </span>
                  <h2 className="mt-1 text-2xl font-extrabold text-[#1E1633] sm:text-3xl">
                    {formatCoverageMonths(
                      selectedScenario.estimated_coverage_months,
                    )}
                  </h2>
                  <p className="text-sm text-[#5B526B]">
                    Estimated replacement-care duration for{' '}
                    <strong className="text-[#1E1633]">
                      {formatINR(selectedScenario.benefit_amount)}
                    </strong>{' '}
                    ({selectedScenario.payment_style === 'lump_sum'
                      ? 'lump-sum basis'
                      : 'monthly-support basis'}
                    )
                  </p>
                </div>

                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#E8F7F5] text-[#0D9488]">
                  <CalendarClock className="h-6 w-6" aria-hidden="true" />
                </div>
              </div>

              {selectedScenario.estimated_coverage_months === null && (
                <Alert variant="warning" title="Duration not calculable">
                  {selectedScenario.explanation ??
                    'Estimated monthly replacement cost is ₹0, so coverage duration cannot be calculated.'}
                </Alert>
              )}

              {remainingAfterHorizon !== null && (
                <div className="rounded-xl border border-[#E6E0EE] bg-[#FAF8FC] p-4 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <label
                      htmlFor="horizon-months"
                      className="font-semibold text-[#1E1633]"
                    >
                      Illustrative remaining pool after {horizonMonths} months:
                    </label>
                    <span className="font-bold text-[#3B1F5E] text-sm">
                      {formatINR(remainingAfterHorizon)}
                    </span>
                  </div>
                  <input
                    id="horizon-months"
                    type="range"
                    min={1}
                    max={36}
                    value={horizonMonths}
                    onChange={(e) => setHorizonMonths(Number(e.target.value))}
                    className="w-full accent-[#3B1F5E]"
                  />
                  <div className="flex justify-between text-[11px] text-[#5B526B]">
                    <span>1 month</span>
                    <span>18 months</span>
                    <span>36 months</span>
                  </div>
                </div>
              )}

              <div className="space-y-1.5 text-xs text-[#4B3F63]">
                <p className="font-semibold text-[#1E1633]">
                  Scenario assumptions:
                </p>
                <ul className="list-disc pl-5 space-y-0.5">
                  {selectedScenario.assumptions.map((assumption, idx) => (
                    <li key={idx}>{assumption}</li>
                  ))}
                </ul>
              </div>
            </Card>
          )}

          {/* Comparison chart & cards */}
          <Card className="space-y-4">
            <div>
              <h2 className="text-lg font-bold text-[#1E1633]">
                Scenario comparison
              </h2>
              <p className="text-xs text-[#5B526B]">
                Comparing illustrative hypothetical benefit amounts (in months
                of estimated care coverage)
              </p>
            </div>

            {monthlyCost <= 0 ? (
              <Alert variant="info">
                Add non-zero care activities in the Care Mapper to compare
                coverage durations across benefit amounts.
              </Alert>
            ) : (
              <>
                <div className="h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={chartData}
                      margin={{ top: 8, right: 16, left: 0, bottom: 8 }}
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
                        unit=" mo"
                      />
                      <Tooltip
                        formatter={(value: number) => [
                          `${value.toFixed(2)} months`,
                          'Estimated coverage',
                        ]}
                        contentStyle={{
                          borderRadius: '12px',
                          borderColor: '#E6E0EE',
                          fontSize: '12px',
                        }}
                      />
                      <Bar dataKey="months" radius={[8, 8, 0, 0]} maxBarSize={56}>
                        {chartData.map((entry) => (
                          <Cell
                            key={entry.amount}
                            fill={entry.isSelected ? '#C81E6E' : '#3B1F5E'}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  {comparisonResults.map((item) => {
                    const isSelected =
                      selectedScenario?.benefit_amount === item.benefit_amount;
                    return (
                      <button
                        key={item.benefit_amount}
                        type="button"
                        onClick={() => {
                          setBenefitAmountInput(String(item.benefit_amount));
                          setSelectedScenario(item);
                        }}
                        className={`rounded-xl border p-3 text-left transition-colors ${
                          isSelected
                            ? 'border-[#C81E6E] bg-[#FCECF3]/60'
                            : 'border-[#E6E0EE] bg-[#FAF8FC] hover:bg-[#F3EEF9]'
                        }`}
                      >
                        <div className="text-xs font-medium text-[#5B526B]">
                          Hypothetical amount
                        </div>
                        <div className="text-base font-bold text-[#1E1633]">
                          {formatINR(item.benefit_amount)}
                        </div>
                        <div className="mt-1 text-xs font-semibold text-[#0B7369]">
                          {formatCoverageMonths(item.estimated_coverage_months)}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </Card>

          <Alert variant="info">
            <div className="flex items-start gap-2">
              <Info className="h-4 w-4 shrink-0 mt-0.5 hidden" aria-hidden="true" />
              <span>
                {selectedScenario?.disclaimer ??
                  'This is an illustrative benefit-design scenario, not an insurance quote or recommendation.'}{' '}
                Real product design requires expert validation, underwriting, and
                insurer approval.
              </span>
            </div>
          </Alert>
        </div>
      </div>

      <DisclaimerBanner compact />

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <Button variant="ghost" onClick={() => setCurrentStep('dashboard')}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Impact Dashboard
        </Button>

        <Button size="lg" onClick={() => setCurrentStep('summary')}>
          View assessment summary
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}
