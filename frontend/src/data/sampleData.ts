import type { CareActivity, CareCategory, HouseholdInfo, SampleRateItem } from '../types/careweave';

export interface CategoryMetadata {
  value: CareCategory;
  label: string;
  description: string;
  defaultLabel: string;
  color: string;
  bgTint: string;
  borderTint: string;
  textTint: string;
}

export const CARE_CATEGORIES: Record<CareCategory, CategoryMetadata> = {
  childcare: {
    value: 'childcare',
    label: 'Childcare',
    description: 'Supervision, school support, and daily child routines',
    defaultLabel: 'Child supervision',
    color: '#3B1F5E',
    bgTint: 'bg-[#F3EEF9]',
    borderTint: 'border-[#D8C9EE]',
    textTint: 'text-[#3B1F5E]',
  },
  eldercare: {
    value: 'eldercare',
    label: 'Eldercare',
    description: 'Companionship, mobility help, and daily assistance',
    defaultLabel: 'Daily assistance',
    color: '#C81E6E',
    bgTint: 'bg-[#FCECF3]',
    borderTint: 'border-[#F5C2DA]',
    textTint: 'text-[#A01556]',
  },
  household: {
    value: 'household',
    label: 'Household',
    description: 'Cleaning, cooking, laundry, and routine upkeep',
    defaultLabel: 'Household tasks',
    color: '#0D9488',
    bgTint: 'bg-[#E8F7F5]',
    borderTint: 'border-[#B6E6E0]',
    textTint: 'text-[#0B7369]',
  },
  support: {
    value: 'support',
    label: 'Practical support',
    description: 'Errands, scheduling, coordination, and transport',
    defaultLabel: 'Practical support',
    color: '#D97706',
    bgTint: 'bg-[#FEF5E4]',
    borderTint: 'border-[#F9DC9C]',
    textTint: 'text-[#92400E]',
  },
};

export const CARE_CATEGORY_LIST: CategoryMetadata[] = [
  CARE_CATEGORIES.childcare,
  CARE_CATEGORIES.eldercare,
  CARE_CATEGORIES.household,
  CARE_CATEGORIES.support,
];

/**
 * Illustrative starter rates from CAREWEAVE.md.
 * Labelled clearly as illustrative sample rates — not verified quotations.
 */
export const ILLUSTRATIVE_RATES: SampleRateItem[] = [
  { category: 'childcare', label: 'Childcare', rate_per_hour: 100 },
  { category: 'eldercare', label: 'Eldercare', rate_per_hour: 150 },
  { category: 'household', label: 'Household', rate_per_hour: 80 },
  { category: 'support', label: 'Practical support', rate_per_hour: 100 },
];

export const RATES_DISCLAIMER =
  'Illustrative sample rates — not verified market quotations.';

export const SAMPLE_HOUSEHOLD: HouseholdInfo = {
  display_name: 'Sample household (Demo)',
  dependants: 3,
  notes: 'Illustrative demo household with childcare, eldercare, and household support.',
  currency: 'INR',
};

/**
 * Worked example fixture from CAREWEAVE.md:
 * - Childcare: 4 hrs × ₹100 = ₹400/day
 * - Eldercare: 3 hrs × ₹150 = ₹450/day
 * - Household: 3 hrs × ₹80 = ₹240/day
 * Expected totals: ₹1,090/day, ₹32,700/month (30d), ₹397,850/year (365d)
 */
export const SAMPLE_ACTIVITIES: CareActivity[] = [
  {
    id: 'activity-1',
    category: 'childcare',
    label: 'Child supervision',
    hours_per_day: 4,
    rate_per_hour: 100,
    rate_source: 'illustrative_sample',
    notes: 'After-school care and homework supervision',
  },
  {
    id: 'activity-2',
    category: 'eldercare',
    label: 'Daily assistance',
    hours_per_day: 3,
    rate_per_hour: 150,
    rate_source: 'illustrative_sample',
    notes: 'Companionship and meal/medication reminders',
  },
  {
    id: 'activity-3',
    category: 'household',
    label: 'Household tasks',
    hours_per_day: 3,
    rate_per_hour: 80,
    rate_source: 'illustrative_sample',
    notes: 'Cooking, cleaning, and routine household upkeep',
  },
];

export const ILLUSTRATIVE_BENEFIT_AMOUNTS: number[] = [300000, 500000, 1000000];
