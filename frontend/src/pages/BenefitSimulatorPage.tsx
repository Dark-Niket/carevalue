import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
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
  const [supportError, setSupportError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [isNetworkErr, setIsNetworkErr] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [comparisonResults, setComparisonResults] = useState<
    BenefitScenarioResponse[]
  >([]);
  const scenarioAbortRef = useRef<AbortController | null>(null);
  const scenarioSeqRef = useRef<number>(0);

  useEffect(() => {
    if (monthlyCost > 0) {
      setMonthlySupportInput(String(Math.round(monthlyCost)));
    }
  }, [monthlyCost]);

  const runScenarios = useCallback(
    async (
      customAmount: number,
      style: PaymentStyle,
      monthlySupportVal?: number,
      options?: { useMock?: boolean },
    ) => {
      scenarioAbortRef.current?.abort();
      const controller = new AbortController();
      scenarioAbortRef.current = controller;
      const seq = ++scenarioSeqRef.current;

      setIsLoading(true);
      setApiError(null);
      setIsNetworkErr(false);

      const effectiveUseMock = options?.useMock ?? useMockApi;

      try {
        const mainResult = await simulateBenefitScenario(
          {
            estimated_monthly_replacement_cost: monthlyCost,
            benefit_amount: customAmount,
            payment_style: style,
            monthly_support_amount:
              style === 'monthly_support' ? monthlySupportVal : undefined,
          },
          { useMock: effectiveUseMock, signal: controller.signal },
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
              { useMock: effectiveUseMock, signal: controller.signal },
            ),
          ),
        );

        if (seq !== scenarioSeqRef.current) {
          return;
        }
        setSelectedScenario(mainResult);
        setComparisonResults(comparisons);
      } catch (err) {
        if (
          seq !== scenarioSeqRef.current ||
          (err instanceof DOMException && err.name === 'AbortError')
        ) {
          return;
        }
        if (err instanceof ApiClientError) {
          setApiError(err.message);
          setIsNetworkErr(err.isNetworkError);
        } else if (err instanceof Error) {
          setApiError(err.message);
        } else {
          setApiError('Unable to simulate benefit scenarios.');
        }
      } finally {
        if (seq === scenarioSeqRef.current) {
          setIsLoading(false);
        }
      }
    },
    [monthlyCost, setSelectedScenario, useMockApi],
  );

  useEffect(() => {
    const initialAmt = Number(benefitAmountInput);
    if (Number.isFinite(initialAmt) && initialAmt > 0) {
      runScenarios(initialAmt, paymentStyle, Number(monthlySupportInput));
    }
    return () => {
      scenarioAbortRef.current?.abort();
    };
    // Run on mount or when monthlyCost / API mode changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [monthlyCost, useMockApi]);

  const validateInputs = (
    amountVal: number,
    style: PaymentStyle,
    supportVal: number,
  ): boolean => {
    let valid = true;
    if (!Number.isFinite(amountVal) || amountVal <= 0) {
      setAmountError('Please enter a hypothetical benefit amount greater than ₹0.');
      valid = false;
    } else {
      setAmountError(null);
    }

    if (style === 'monthly_support') {
      if (!Number.isFinite(supportVal) || supportVal <= 0) {
        setSupportError('Monthly support amount must be greater than ₹0.');
        valid = false;
      } else {
        setSupportError(null);
      }
    } else {
      setSupportError(null);
    }
    return valid;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = Number(benefitAmountInput);
    const parsedSupport = Number(monthlySupportInput);
    if (!validateInputs(parsedAmount, paymentStyle, parsedSupport)) {
      return;
    }
    runScenarios(
      parsedAmount,
      paymentStyle,
      paymentStyle === 'monthly_support' ? parsedSupport : undefined,
    );
  };

  const handleQuickAmount = (amt: number) => {
    setBenefitAmountInput(String(amt));
    const parsedSupport = Number(monthlySupportInput);
    if (!validateInputs(amt, paymentStyle, parsedSupport)) {
      return;
    }
    runScenarios(
      amt,
      paymentStyle,
      paymentStyle === 'monthly_support' ? parsedSupport : undefined,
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
    <div className="space-y-6 animate-cw-enter">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono-tabular text-xs text-[#7b7266]">
            Step 4 of 4
          </p>
          <h1 className="mt-1 text-[28px] leading-[1.15] font-medium text-[#1f1b16] sm:text-[32px]">
            Benefit design simulator
          </h1>
          <p className="mt-1.5 text-sm text-[#5e554a]">
            Explore how hypothetical benefit amounts compare against your
            estimated monthly replacement cost of{' '}
            <span className="font-mono-tabular font-medium text-[#1f1b16]">
              {formatINR(monthlyCost)}/month
            </span>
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
                  onClick={() => {
                    setUseMockApi(true);
                    runScenarios(
                      Number(benefitAmountInput) || 500000,
                      paymentStyle,
                      Number(monthlySupportInput),
                      { useMock: true },
                    );
                  }}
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
                <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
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
            <h2 className="text-base font-medium text-[#1f1b16]">
              Configure hypothetical scenario
            </h2>
            <p className="mt-1 text-xs text-[#7b7266]">
              Example amounts are illustrative only, not recommended or approved
              cover.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <span className="block text-xs font-medium text-[#5e554a] mb-2">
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
                      className={`font-mono-tabular rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors duration-150 ${
                        isActive
                          ? 'border-[#3b1f5e] bg-[#3b1f5e] text-[#fdfbf7]'
                          : 'border-[#1f1b16]/15 bg-[#fdfbf7] text-[#1f1b16] hover:bg-[#efe9df]'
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
                className="block text-sm font-medium text-[#1f1b16]"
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
                aria-invalid={Boolean(amountError)}
                aria-describedby={amountError ? 'benefit-amount-error' : undefined}
                className={`font-mono-tabular mt-1.5 h-10 w-full rounded-lg border px-3.5 text-sm text-[#1f1b16] focus:outline-none focus:ring-2 ${
                  amountError
                    ? 'border-[#dc2626] bg-[#fef2f2] focus:ring-[#dc2626]/20'
                    : 'border-[#1f1b16]/15 bg-[#fdfbf7] focus:border-[#3b1f5e] focus:ring-[#3b1f5e]/15'
                }`}
              />
              {amountError && (
                <p id="benefit-amount-error" className="mt-1 text-xs text-[#dc2626]">
                  {amountError}
                </p>
              )}
            </div>

            <div>
              <span className="block text-sm font-medium text-[#1f1b16] mb-1.5">
                Payment structure
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setPaymentStyle('lump_sum');
                    setSupportError(null);
                    const amt = Number(benefitAmountInput);
                    if (Number.isFinite(amt) && amt > 0) {
                      runScenarios(amt, 'lump_sum');
                    }
                  }}
                  className={`rounded-lg border px-3 py-2.5 text-left text-xs transition-colors duration-150 ${
                    paymentStyle === 'lump_sum'
                      ? 'border-[#3b1f5e] bg-[#f0ebf5] text-[#1f1b16]'
                      : 'border-[#1f1b16]/12 bg-[#fdfbf7] text-[#5e554a] hover:bg-[#efe9df]/60'
                  }`}
                >
                  <div className="font-medium text-[#1f1b16]">Lump sum</div>
                  <div className="text-[11px] text-[#7b7266]">
                    One-time hypothetical pool
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setPaymentStyle('monthly_support');
                    const amt = Number(benefitAmountInput);
                    const sup = Number(monthlySupportInput) || monthlyCost;
                    if (
                      Number.isFinite(amt) &&
                      amt > 0 &&
                      Number.isFinite(sup) &&
                      sup > 0
                    ) {
                      setSupportError(null);
                      runScenarios(amt, 'monthly_support', sup);
                    }
                  }}
                  className={`rounded-lg border px-3 py-2.5 text-left text-xs transition-colors duration-150 ${
                    paymentStyle === 'monthly_support'
                      ? 'border-[#3b1f5e] bg-[#f0ebf5] text-[#1f1b16]'
                      : 'border-[#1f1b16]/12 bg-[#fdfbf7] text-[#5e554a] hover:bg-[#efe9df]/60'
                  }`}
                >
                  <div className="font-medium text-[#1f1b16]">
                    Monthly support
                  </div>
                  <div className="text-[11px] text-[#7b7266]">
                    Fixed monthly payout
                  </div>
                </button>
              </div>
            </div>

            {paymentStyle === 'monthly_support' && (
              <div>
                <label
                  htmlFor="monthly-support-amount"
                  className="block text-sm font-medium text-[#1f1b16]"
                >
                  Hypothetical monthly support (₹/month)
                </label>
                <input
                  id="monthly-support-amount"
                  type="number"
                  min="500"
                  step="500"
                  value={monthlySupportInput}
                  onChange={(e) => {
                    setMonthlySupportInput(e.target.value);
                    if (supportError) setSupportError(null);
                  }}
                  aria-invalid={Boolean(supportError)}
                  aria-describedby={
                    supportError ? 'monthly-support-error' : 'monthly-support-help'
                  }
                  className={`font-mono-tabular mt-1.5 h-10 w-full rounded-lg border px-3.5 text-sm text-[#1f1b16] focus:outline-none focus:ring-2 ${
                    supportError
                      ? 'border-[#dc2626] bg-[#fef2f2] focus:ring-[#dc2626]/20'
                      : 'border-[#1f1b16]/15 bg-[#fdfbf7] focus:border-[#3b1f5e] focus:ring-[#3b1f5e]/15'
                  }`}
                />
                {supportError ? (
                  <p
                    id="monthly-support-error"
                    className="mt-1 text-xs text-[#dc2626]"
                  >
                    {supportError}
                  </p>
                ) : (
                  <p
                    id="monthly-support-help"
                    className="mt-1 text-xs text-[#7b7266]"
                  >
                    Compare against estimated care cost of{' '}
                    <span className="font-mono-tabular">
                      {formatINR(monthlyCost)}
                    </span>
                    /month.
                  </p>
                )}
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
            <Card className="space-y-5">
              <div>
                <span className="text-xs font-medium text-[#3b1f5e]">
                  Selected hypothetical scenario
                </span>
                <h2 className="font-mono-tabular mt-1.5 text-[28px] leading-tight font-medium text-[#1f1b16] sm:text-[32px]">
                  {formatCoverageMonths(
                    selectedScenario.estimated_coverage_months,
                  )}
                </h2>
                <p className="mt-1 text-sm text-[#5e554a]">
                  Estimated replacement-care duration for{' '}
                  <span className="font-mono-tabular font-medium text-[#1f1b16]">
                    {formatINR(selectedScenario.benefit_amount)}
                  </span>{' '}
                  ({selectedScenario.payment_style === 'lump_sum'
                    ? 'lump-sum basis'
                    : 'monthly-support basis'}
                  )
                </p>
              </div>

              {selectedScenario.estimated_coverage_months === null && (
                <Alert variant="warning" title="Duration not calculable">
                  {selectedScenario.explanation ??
                    'Estimated monthly replacement cost is ₹0, so coverage duration cannot be calculated.'}
                </Alert>
              )}

              {remainingAfterHorizon !== null && (
                <div className="rounded-xl border border-[#1f1b16]/8 bg-[#f7f4ee] p-4 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <label
                      htmlFor="horizon-months"
                      className="font-medium text-[#1f1b16]"
                    >
                      Illustrative remaining pool after {horizonMonths} months
                    </label>
                    <span className="font-mono-tabular text-sm font-medium text-[#3b1f5e]">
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
                    className="w-full accent-[#3b1f5e]"
                  />
                  <div className="font-mono-tabular flex justify-between text-[11px] text-[#7b7266]">
                    <span>1 mo</span>
                    <span>18 mo</span>
                    <span>36 mo</span>
                  </div>
                </div>
              )}

              <div className="space-y-1.5 text-xs text-[#5e554a]">
                <p className="font-medium text-[#1f1b16]">
                  Scenario assumptions
                </p>
                <ul className="list-disc pl-4 space-y-0.5">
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
              <h2 className="text-base font-medium text-[#1f1b16]">
                Scenario comparison
              </h2>
              <p className="text-xs text-[#7b7266]">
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
                <div className="h-60 w-full">
                  <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                    <BarChart
                      data={chartData}
                      margin={{ top: 8, right: 16, left: 0, bottom: 8 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5dfd5" vertical={false} />
                      <XAxis
                        dataKey="label"
                        tick={{ fill: '#7b7266', fontSize: 11, fontFamily: 'IBM Plex Mono, monospace' }}
                        axisLine={{ stroke: 'rgba(31,27,22,0.12)' }}
                        tickLine={false}
                      />
                      <YAxis
                        tick={{ fill: '#7b7266', fontSize: 11, fontFamily: 'IBM Plex Mono, monospace' }}
                        axisLine={false}
                        tickLine={false}
                        unit=" mo"
                      />
                      <Tooltip
                        formatter={(value) => [
                          `${Number(value ?? 0).toFixed(2)} months`,
                          'Estimated coverage',
                        ]}
                        contentStyle={{
                          backgroundColor: '#fdfbf7',
                          borderRadius: '10px',
                          borderColor: 'rgba(31,27,22,0.12)',
                          fontSize: '12px',
                          color: '#1f1b16',
                        }}
                      />
                      <Bar dataKey="months" radius={[6, 6, 0, 0]} maxBarSize={52}>
                        {chartData.map((entry) => (
                          <Cell
                            key={entry.amount}
                            fill={entry.isSelected ? '#3b1f5e' : '#d4cdc2'}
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
                        className={`rounded-xl border p-3.5 text-left transition-colors duration-150 ${
                          isSelected
                            ? 'border-[#3b1f5e] bg-[#f0ebf5]/60'
                            : 'border-[#1f1b16]/10 bg-[#f7f4ee] hover:bg-[#efe9df]'
                        }`}
                      >
                        <div className="text-xs text-[#7b7266]">
                          Hypothetical amount
                        </div>
                        <div className="font-mono-tabular mt-1 text-base font-medium text-[#1f1b16]">
                          {formatINR(item.benefit_amount)}
                        </div>
                        <div className="font-mono-tabular mt-1 text-xs font-medium text-[#3b1f5e]">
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
            <span>
              {selectedScenario?.disclaimer ??
                'This is an illustrative benefit-design scenario, not an insurance quote or recommendation.'}{' '}
              Real product design requires expert validation, underwriting, and
              insurer approval.
            </span>
          </Alert>
        </div>
      </div>

      <DisclaimerBanner compact />

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <Button variant="ghost" onClick={() => setCurrentStep('dashboard')}>
          <ArrowLeft className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
          Back to Impact Dashboard
        </Button>

        <Button size="lg" onClick={() => setCurrentStep('summary')}>
          View assessment summary
          <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}
