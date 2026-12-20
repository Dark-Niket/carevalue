export type CareCategory = 'childcare' | 'eldercare' | 'household' | 'support';

export type RateSource = 'illustrative_sample' | 'user_provided';

export type PaymentStyle = 'lump_sum' | 'monthly_support';

export type WizardStep =
  | 'landing'
  | 'household'
  | 'care-mapper'
  | 'dashboard'
  | 'benefit-simulator'
  | 'summary';

export interface HouseholdInfo {
  display_name: string;
  dependants: number;
  notes?: string;
  currency: 'INR';
}

export interface CareActivity {
  id: string;
  category: CareCategory;
  label: string;
  hours_per_day: number;
  rate_per_hour: number;
  rate_source: RateSource;
  notes?: string;
}

export interface HealthResponse {
  status: string;
  service: string;
}

export interface SampleRateItem {
  category: CareCategory;
  label: string;
  rate_per_hour: number;
}

export interface RatesResponse {
  currency: string;
  rate_basis: string;
  disclaimer: string;
  rates: SampleRateItem[];
}

export interface CalculateRequest {
  household: {
    display_name: string;
    dependants: number;
  };
  care_activities: Array<{
    id: string;
    category: CareCategory;
    label: string;
    hours_per_day: number;
    rate_per_hour: number;
    rate_source: string;
  }>;
}

export interface PeriodTotals {
  daily: number;
  monthly: number;
  annual: number;
}

export interface CategoryBreakdownItem extends PeriodTotals {
  category: CareCategory;
  label: string;
}

export interface ActivityBreakdownItem extends PeriodTotals {
  activity_id: string;
  category: CareCategory;
  label: string;
  hours_per_day: number;
  rate_per_hour: number;
}

export interface CalculateResponse {
  currency: string;
  period_assumptions: {
    monthly_days: number;
    annual_days: number;
  };
  totals: PeriodTotals;
  category_breakdown: CategoryBreakdownItem[];
  activity_breakdown: ActivityBreakdownItem[];
  total_hours_per_day: number;
  activity_count: number;
  disclaimer: string;
}

export interface BenefitScenarioRequest {
  estimated_monthly_replacement_cost: number;
  benefit_amount: number;
  payment_style: PaymentStyle;
  monthly_support_amount?: number;
}

export interface BenefitScenarioResponse {
  currency: string;
  benefit_amount: number;
  estimated_monthly_replacement_cost: number;
  payment_style: PaymentStyle;
  estimated_coverage_months: number | null;
  assumptions: string[];
  disclaimer: string;
  explanation?: string;
}

export interface ApiErrorResponse {
  detail: string;
}
