import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from '../App';
import { SAMPLE_ACTIVITIES, SAMPLE_HOUSEHOLD } from '../data/sampleData';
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
});
