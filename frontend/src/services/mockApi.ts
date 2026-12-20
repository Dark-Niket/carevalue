import {
  CARE_CATEGORIES,
  ILLUSTRATIVE_RATES,
  RATES_DISCLAIMER,
} from '../data/sampleData';
import type {
  ActivityBreakdownItem,
  BenefitScenarioRequest,
  BenefitScenarioResponse,
  CalculateRequest,
  CalculateResponse,
  CareCategory,
  CategoryBreakdownItem,
  HealthResponse,
  RatesResponse,
} from '../types/careweave';

function roundCurrency(value: number): number {
  return Math.round(value * 100) / 100;
}

export async function mockGetHealth(): Promise<HealthResponse> {
  return {
    status: 'ok',
    service: 'careweave-api (mock)',
  };
}

export async function mockGetRates(): Promise<RatesResponse> {
  return {
    currency: 'INR',
    rate_basis: 'illustrative_sample',
    disclaimer: RATES_DISCLAIMER,
    rates: ILLUSTRATIVE_RATES,
  };
}

export async function mockCalculateCosts(
  payload: CalculateRequest,
): Promise<CalculateResponse> {
  if (!payload.care_activities || payload.care_activities.length === 0) {
    return {
      currency: 'INR',
      period_assumptions: {
        monthly_days: 30,
        annual_days: 365,
      },
      totals: { daily: 0, monthly: 0, annual: 0 },
      category_breakdown: [],
      activity_breakdown: [],
      total_hours_per_day: 0,
      activity_count: 0,
      disclaimer:
        'Estimates are based on entered or illustrative replacement-service rates. They are not verified quotations.',
    };
  }

  for (const act of payload.care_activities) {
    if (!Number.isFinite(act.hours_per_day) || act.hours_per_day <= 0 || act.hours_per_day > 24) {
      throw new Error('hours_per_day must be greater than 0 and no more than 24.');
    }
    if (!Number.isFinite(act.rate_per_hour) || act.rate_per_hour < 0) {
      throw new Error('rate_per_hour must be 0 or greater.');
    }
  }

  const activity_breakdown: ActivityBreakdownItem[] = payload.care_activities.map((act) => {
    const daily = roundCurrency(act.hours_per_day * act.rate_per_hour);
    const monthly = roundCurrency(daily * 30);
    const annual = roundCurrency(daily * 365);
    return {
      activity_id: act.id,
      category: act.category,
      label: act.label.trim() || CARE_CATEGORIES[act.category].defaultLabel,
      hours_per_day: act.hours_per_day,
      rate_per_hour: act.rate_per_hour,
      daily,
      monthly,
      annual,
    };
  });

  const categoryMap = new Map<CareCategory, CategoryBreakdownItem>();
  for (const item of activity_breakdown) {
    const existing = categoryMap.get(item.category);
    if (existing) {
      existing.daily = roundCurrency(existing.daily + item.daily);
      existing.monthly = roundCurrency(existing.monthly + item.monthly);
      existing.annual = roundCurrency(existing.annual + item.annual);
    } else {
      categoryMap.set(item.category, {
        category: item.category,
        label: CARE_CATEGORIES[item.category].label,
        daily: item.daily,
        monthly: item.monthly,
        annual: item.annual,
      });
    }
  }

  const totalDaily = roundCurrency(
    activity_breakdown.reduce((sum, item) => sum + item.daily, 0),
  );
  const totalMonthly = roundCurrency(totalDaily * 30);
  const totalAnnual = roundCurrency(totalDaily * 365);
  const totalHours = roundCurrency(
    activity_breakdown.reduce((sum, item) => sum + item.hours_per_day, 0),
  );

  return {
    currency: 'INR',
    period_assumptions: {
      monthly_days: 30,
      annual_days: 365,
    },
    totals: {
      daily: totalDaily,
      monthly: totalMonthly,
      annual: totalAnnual,
    },
    category_breakdown: Array.from(categoryMap.values()),
    activity_breakdown,
    total_hours_per_day: totalHours,
    activity_count: activity_breakdown.length,
    disclaimer:
      'Estimates are based on entered or illustrative replacement-service rates. They are not verified quotations.',
  };
}

export async function mockCalculateBenefitScenario(
  payload: BenefitScenarioRequest,
): Promise<BenefitScenarioResponse> {
  if (!Number.isFinite(payload.benefit_amount) || payload.benefit_amount <= 0) {
    throw new Error('benefit_amount must be greater than 0.');
  }

  const baseAssumptions = [
    'The benefit amount is hypothetical.',
    'The monthly replacement cost is an estimate.',
    'No premium, eligibility, or policy approval is calculated.',
  ];

  const monthlyCost = payload.estimated_monthly_replacement_cost;

  if (payload.payment_style === 'monthly_support') {
    const monthlySupport = payload.monthly_support_amount ?? monthlyCost;
    if (!Number.isFinite(monthlySupport) || monthlySupport <= 0) {
      return {
        currency: 'INR',
        benefit_amount: payload.benefit_amount,
        estimated_monthly_replacement_cost: monthlyCost,
        payment_style: payload.payment_style,
        estimated_coverage_months: null,
        assumptions: baseAssumptions,
        disclaimer:
          'This is an illustrative benefit-design scenario, not an insurance quote or recommendation.',
        explanation:
          'Monthly support amount must be greater than ₹0 to calculate support duration.',
      };
    }

    const months = Number((payload.benefit_amount / monthlySupport).toFixed(2));
    return {
      currency: 'INR',
      benefit_amount: payload.benefit_amount,
      estimated_monthly_replacement_cost: monthlyCost,
      payment_style: payload.payment_style,
      estimated_coverage_months: months,
      assumptions: [
        ...baseAssumptions,
        `Assumes a fixed monthly support payout of ₹${Math.round(monthlySupport).toLocaleString('en-IN')}/month.`,
      ],
      disclaimer:
        'This is an illustrative benefit-design scenario, not an insurance quote or recommendation.',
    };
  }

  if (!Number.isFinite(monthlyCost) || monthlyCost <= 0) {
    return {
      currency: 'INR',
      benefit_amount: payload.benefit_amount,
      estimated_monthly_replacement_cost: monthlyCost,
      payment_style: payload.payment_style,
      estimated_coverage_months: null,
      assumptions: baseAssumptions,
      disclaimer:
        'This is an illustrative benefit-design scenario, not an insurance quote or recommendation.',
      explanation:
        'Estimated monthly replacement cost is ₹0, so coverage duration cannot be calculated.',
    };
  }

  const coverageMonths = Number((payload.benefit_amount / monthlyCost).toFixed(2));

  return {
    currency: 'INR',
    benefit_amount: payload.benefit_amount,
    estimated_monthly_replacement_cost: monthlyCost,
    payment_style: payload.payment_style,
    estimated_coverage_months: coverageMonths,
    assumptions: baseAssumptions,
    disclaimer:
      'This is an illustrative benefit-design scenario, not an insurance quote or recommendation.',
  };
}
