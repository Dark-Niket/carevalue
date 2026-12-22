import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from '../App';
import { SAMPLE_ACTIVITIES, SAMPLE_HOUSEHOLD } from '../data/sampleData';
import { ApiClientError, calculateReplacementCosts } from '../services/api';
import {
  mockCalculateBenefitScenario,
  mockCalculateCosts,
} from '../services/mockApi';
import { formatINR } from '../utils/format';

// Polyfill ResizeObserver for Recharts ResponsiveContainer in jsdom
class ResizeObserverMock {
  observe() {}
  unobserve() {}
  disconnect() {}
}
globalThis.ResizeObserver = ResizeObserverMock;

describe('CareWeave calculation & formatting contracts', () => {
  it('computes the exact documented sample totals (₹1,090 / ₹32,700 / ₹397,850)', async () => {
    const result = await mockCalculateCosts({
      household: {
        display_name: SAMPLE_HOUSEHOLD.display_name,
        dependants: SAMPLE_HOUSEHOLD.dependants,
      },
      care_activities: SAMPLE_ACTIVITIES,
    });

    expect(result.totals.daily).toBe(1090);
    expect(result.totals.monthly).toBe(32700);
    expect(result.totals.annual).toBe(397850);
    expect(result.total_hours_per_day).toBe(10);
    expect(result.activity_count).toBe(3);

    expect(formatINR(result.totals.daily)).toBe('₹1,090');
    expect(formatINR(result.totals.monthly)).toBe('₹32,700');
    expect(formatINR(result.totals.annual)).toBe('₹3,97,850');
  });

  it('calculates lump-sum benefit coverage months and handles zero cost safely', async () => {
    const res = await mockCalculateBenefitScenario({
      estimated_monthly_replacement_cost: 32700,
      benefit_amount: 500000,
      payment_style: 'lump_sum',
    });
    expect(res.estimated_coverage_months).toBe(15.29);

    const zeroRes = await mockCalculateBenefitScenario({
      estimated_monthly_replacement_cost: 0,
      benefit_amount: 500000,
      payment_style: 'lump_sum',
    });
    expect(zeroRes.estimated_coverage_months).toBeNull();
    expect(zeroRes.explanation).toBeTruthy();
  });

  it('calculates monthly_support benefit coverage and handles invalid monthly support safely', async () => {
    const res = await mockCalculateBenefitScenario({
      estimated_monthly_replacement_cost: 32700,
      benefit_amount: 500000,
      payment_style: 'monthly_support',
      monthly_support_amount: 25000,
    });
    expect(res.estimated_coverage_months).toBe(20);

    const zeroSupport = await mockCalculateBenefitScenario({
      estimated_monthly_replacement_cost: 32700,
      benefit_amount: 500000,
      payment_style: 'monthly_support',
      monthly_support_amount: 0,
    });
    expect(zeroSupport.estimated_coverage_months).toBeNull();
    expect(zeroSupport.explanation).toBeTruthy();
  });
});

describe('API client error handling', () => {
  const originalFetch = globalThis.fetch;

  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it('parses JSON detail on HTTP error and marks network failures', async () => {
    globalThis.fetch = vi.fn().mockResolvedValueOnce(
      new Response(JSON.stringify({ detail: 'Invalid care activity' }), {
        status: 422,
        headers: { 'Content-Type': 'application/json' },
      }),
    );

    await expect(
      calculateReplacementCosts(
        {
          household: { display_name: 'Test', dependants: 1 },
          care_activities: [],
        },
        { useMock: false },
      ),
    ).rejects.toMatchObject({
      name: 'ApiClientError',
      message: 'Invalid care activity',
      status: 422,
      isNetworkError: false,
    } satisfies Partial<ApiClientError>);

    globalThis.fetch = vi.fn().mockRejectedValueOnce(new TypeError('Failed to fetch'));

    await expect(
      calculateReplacementCosts(
        {
          household: { display_name: 'Test', dependants: 1 },
          care_activities: [],
        },
        { useMock: false },
      ),
    ).rejects.toMatchObject({
      name: 'ApiClientError',
      isNetworkError: true,
    } satisfies Partial<ApiClientError>);
  });
});

describe('CareWeave end-to-end UI journey', () => {
  it('walks through Landing -> Sample Care Mapper -> Impact Dashboard -> Benefit Simulator -> Summary', async () => {
    render(<App />);

    // Switch to Demo API mode via header toggle
    const apiToggle = screen.getByRole('button', { name: /Live API|Demo API/i });
    fireEvent.click(apiToggle);
    expect(screen.getByText('Demo API')).toBeInTheDocument();

    // Load sample household from landing page
    fireEvent.click(
      screen.getByRole('button', { name: /Load sample household/i }),
    );

    // Care Mapper shows 3 sample activities
    expect(
      screen.getByText(/Household care activities \(3\)/i),
    ).toBeInTheDocument();

    // Test validation error on invalid hours (> 24)
    const hoursInput = screen.getByLabelText(/Hours per day/i);
    fireEvent.change(hoursInput, { target: { value: '30' } });
    fireEvent.click(
      screen.getByRole('button', { name: /Add activity to care plan/i }),
    );
    expect(
      screen.getByText(/Hours per day must be greater than 0 and up to 24/i),
    ).toBeInTheDocument();

    // Calculate replacement cost -> Impact Dashboard
    fireEvent.click(
      screen.getByRole('button', { name: /Calculate replacement cost/i }),
    );

    await waitFor(() => {
      expect(
        screen.getByText(/Replacement-cost impact dashboard/i),
      ).toBeInTheDocument();
    });

    // Verify exact documented totals are rendered
    expect(screen.getAllByText('₹1,090').length).toBeGreaterThan(0);
    expect(screen.getAllByText('₹32,700').length).toBeGreaterThan(0);
    expect(screen.getAllByText('₹3,97,850').length).toBeGreaterThan(0);

    // Navigate to Benefit Simulator
    fireEvent.click(
      screen.getByRole('button', { name: /Explore benefit scenarios/i }),
    );

    await waitFor(() => {
      expect(screen.getAllByText(/15\.29 months/i).length).toBeGreaterThan(0);
    });

    // Navigate to Summary
    fireEvent.click(
      screen.getByRole('button', { name: /View assessment summary/i }),
    );

    expect(screen.getByText(/Assessment Summary/i)).toBeInTheDocument();
    expect(
      screen.getByText(/Important methodology & prototype safeguards/i),
    ).toBeInTheDocument();
  });

  it('validates household setup, invalidates stale results on activity removal, and validates monthly_support input', async () => {
    render(<App />);

    // Switch to Demo API mode
    fireEvent.click(screen.getByRole('button', { name: /Live API|Demo API/i }));

    // Go to Household Setup and test dependants validation
    fireEvent.click(
      screen.getByRole('button', { name: /Start household assessment/i }),
    );
    const dependantsInput = screen.getByLabelText(/Number of dependants/i);
    fireEvent.change(dependantsInput, { target: { value: '35' } });
    fireEvent.click(
      screen.getByRole('button', { name: /Continue to Care Mapper/i }),
    );
    expect(
      screen.getByText(/whole number of dependants between 0 and 30/i),
    ).toBeInTheDocument();

    // Load sample household from Care Mapper
    fireEvent.click(
      screen.getByRole('button', { name: /Use sample household/i }),
    );
    fireEvent.click(
      screen.getByRole('button', { name: /Calculate replacement cost/i }),
    );

    await waitFor(() => {
      expect(
        screen.getByText(/Replacement-cost impact dashboard/i),
      ).toBeInTheDocument();
    });

    // Summary stepper button is enabled after calculation
    const summaryStepBtn = screen.getByRole('button', { name: /Summary/i });
    expect(summaryStepBtn).toBeEnabled();

    // Go back to Care Mapper and remove an activity -> stale calculationResult is cleared
    fireEvent.click(
      screen.getAllByRole('button', { name: /Edit care plan/i })[0],
    );
    fireEvent.click(
      screen.getByRole('button', { name: /Remove Child supervision/i }),
    );
    expect(
      screen.getByText(/Household care activities \(2\)/i),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Summary/i })).toBeDisabled();

    // Recalculate and open Benefit Simulator
    fireEvent.click(
      screen.getByRole('button', { name: /Calculate replacement cost/i }),
    );
    await waitFor(() => {
      expect(
        screen.getByText(/Replacement-cost impact dashboard/i),
      ).toBeInTheDocument();
    });
    fireEvent.click(
      screen.getByRole('button', { name: /Explore benefit scenarios/i }),
    );

    // Switch to monthly_support and test inline validation on #monthly-support-amount
    fireEvent.click(
      screen.getByRole('button', { name: /Monthly support/i }),
    );
    const submitBtn = screen.getByRole('button', {
      name: /Simulate coverage duration/i,
    });
    await waitFor(() => {
      expect(submitBtn).toBeEnabled();
    });
    const monthlySupportInput = screen.getByLabelText(
      /Hypothetical monthly support/i,
    );
    fireEvent.change(monthlySupportInput, { target: { value: '0' } });
    fireEvent.click(submitBtn);
    expect(
      screen.getByText(/Monthly support amount must be greater than ₹0/i),
    ).toBeInTheDocument();
    expect(monthlySupportInput).toHaveAttribute('aria-invalid', 'true');
  });
});
