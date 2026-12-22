import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  Edit3,
  Plus,
  Trash2,
} from 'lucide-react';
import { Alert } from '../components/ui/Alert';
import { Badge, CategoryBadge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { CARE_CATEGORIES, CARE_CATEGORY_LIST } from '../data/sampleData';
import { useCareWeave } from '../context/CareWeaveContext';
import type { CareActivity, CareCategory, RateSource } from '../types/careweave';
import { formatHours, formatINR } from '../utils/format';

interface ActivityFormErrors {
  hours?: string;
  rate?: string;
}

export function CareMapperPage() {
  const {
    household,
    activities,
    setActivities,
    rates,
    ratesDisclaimer,
    runCalculation,
    isCalculating,
    calculationError,
    isNetworkFailure,
    setUseMockApi,
    loadSampleHousehold,
    setCurrentStep,
  } = useCareWeave();

  const getSuggestedRate = useCallback(
    (cat: CareCategory): number => {
      const found = rates.find((r) => r.category === cat);
      return found ? found.rate_per_hour : 100;
    },
    [rates],
  );

  const [editingId, setEditingId] = useState<string | null>(null);
  const [category, setCategory] = useState<CareCategory>('childcare');
  const [label, setLabel] = useState<string>('');
  const [hoursInput, setHoursInput] = useState<string>('2');
  const [rateInput, setRateInput] = useState<string>(
    String(getSuggestedRate('childcare')),
  );
  const [rateEdited, setRateEdited] = useState<boolean>(false);
  const [notes, setNotes] = useState<string>('');
  const [errors, setErrors] = useState<ActivityFormErrors>({});

  useEffect(() => {
    if (!editingId && !rateEdited) {
      setRateInput(String(getSuggestedRate(category)));
    }
  }, [category, editingId, getSuggestedRate, rateEdited]);

  const totalHoursPerDay = useMemo(
    () => activities.reduce((sum, item) => sum + item.hours_per_day, 0),
    [activities],
  );

  const handleCategoryChange = (nextCategory: CareCategory) => {
    setCategory(nextCategory);
    if (!editingId) {
      setRateInput(String(getSuggestedRate(nextCategory)));
      setRateEdited(false);
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setCategory('childcare');
    setLabel('');
    setHoursInput('2');
    setRateInput(String(getSuggestedRate('childcare')));
    setRateEdited(false);
    setNotes('');
    setErrors({});
  };

  const startEdit = (activity: CareActivity) => {
    setEditingId(activity.id);
    setCategory(activity.category);
    setLabel(activity.label);
    setHoursInput(String(activity.hours_per_day));
    setRateInput(String(activity.rate_per_hour));
    setRateEdited(true);
    setNotes(activity.notes ?? '');
    setErrors({});
  };

  const handleDelete = (id: string) => {
    setActivities((prev) => prev.filter((item) => item.id !== id));
    if (editingId === id) {
      resetForm();
    }
  };

  const validateAndSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: ActivityFormErrors = {};

    const parsedHours = Number(hoursInput);
    if (
      hoursInput.trim() === '' ||
      !Number.isFinite(parsedHours) ||
      parsedHours <= 0 ||
      parsedHours > 24
    ) {
      nextErrors.hours = 'Hours per day must be greater than 0 and up to 24.';
    }

    const parsedRate = Number(rateInput);
    if (
      rateInput.trim() === '' ||
      !Number.isFinite(parsedRate) ||
      parsedRate < 0
    ) {
      nextErrors.rate = 'Hourly rate must be ₹0 or greater.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const suggestedRate = getSuggestedRate(category);
    const rateSource: RateSource =
      parsedRate === suggestedRate ? 'illustrative_sample' : 'user_provided';

    const cleanLabel =
      label.trim() || CARE_CATEGORIES[category].defaultLabel;

    if (editingId) {
      setActivities((prev) =>
        prev.map((item) =>
          item.id === editingId
            ? {
                ...item,
                category,
                label: cleanLabel,
                hours_per_day: parsedHours,
                rate_per_hour: parsedRate,
                rate_source: rateSource,
                notes: notes.trim() || undefined,
              }
            : item,
        ),
      );
    } else {
      const newActivity: CareActivity = {
        id: `activity-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        category,
        label: cleanLabel,
        hours_per_day: parsedHours,
        rate_per_hour: parsedRate,
        rate_source: rateSource,
        notes: notes.trim() || undefined,
      };
      setActivities((prev) => [...prev, newActivity]);
    }

    resetForm();
  };

  const handleCalculate = async () => {
    const result = await runCalculation();
    if (result) {
      setCurrentStep('dashboard');
    }
  };

  const handleUseDemoAndRetry = async () => {
    setUseMockApi(true);
    const result = await runCalculation({ useMock: true });
    if (result) {
      setCurrentStep('dashboard');
    }
  };

  return (
    <div className="space-y-6 animate-cw-enter">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono-tabular text-xs text-[#7b7266]">
            Step 2 of 4
          </p>
          <h1 className="mt-1 text-[28px] leading-[1.15] font-medium text-[#1f1b16] sm:text-[32px]">
            Care Mapper
          </h1>
          <p className="mt-1.5 text-sm text-[#5e554a]">
            Add the daily care activities for{' '}
            <span className="font-medium text-[#1f1b16]">
              {household.display_name || 'your household'}
            </span>{' '}
            ({household.dependants}{' '}
            {household.dependants === 1 ? 'dependant' : 'dependants'}).
          </p>
        </div>

        <Button variant="outline" size="sm" onClick={loadSampleHousehold}>
          Load sample care plan
        </Button>
      </div>

      {calculationError && (
        <Alert
          variant="error"
          title="Could not calculate replacement costs"
          action={
            <div className="flex flex-wrap gap-2">
              {isNetworkFailure && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleUseDemoAndRetry}
                >
                  Switch to Demo API
                </Button>
              )}
              <Button size="sm" variant="secondary" onClick={handleCalculate}>
                Retry
              </Button>
            </div>
          }
        >
          {calculationError}
        </Alert>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left column: Add / Edit form */}
        <Card className="lg:col-span-5 h-fit" padding="md">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-medium text-[#1f1b16]">
              {editingId ? 'Edit care activity' : 'Add care activity'}
            </h2>
            {editingId && (
              <Button variant="ghost" size="sm" onClick={resetForm}>
                Cancel edit
              </Button>
            )}
          </div>

          <form onSubmit={validateAndSubmit} className="space-y-4" noValidate>
            <div>
              <label
                htmlFor="activity-category"
                className="block text-sm font-medium text-[#1f1b16]"
              >
                Care category
              </label>
              <select
                id="activity-category"
                value={category}
                onChange={(e) =>
                  handleCategoryChange(e.target.value as CareCategory)
                }
                className="mt-1.5 h-10 w-full rounded-lg border border-[#1f1b16]/15 bg-[#fdfbf7] px-3 text-sm text-[#1f1b16] focus:border-[#3b1f5e] focus:outline-none focus:ring-2 focus:ring-[#3b1f5e]/15"
              >
                {CARE_CATEGORY_LIST.map((cat) => (
                  <option key={cat.value} value={cat.value}>
                    {cat.label} — {cat.description}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="activity-label"
                className="block text-sm font-medium text-[#1f1b16]"
              >
                Activity description{' '}
                <span className="font-normal text-[#7b7266]">(optional)</span>
              </label>
              <input
                id="activity-label"
                type="text"
                maxLength={80}
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder={`Default: ${CARE_CATEGORIES[category].defaultLabel}`}
                className="mt-1.5 h-10 w-full rounded-lg border border-[#1f1b16]/15 bg-[#fdfbf7] px-3.5 text-sm text-[#1f1b16] placeholder:text-[#7b7266]/70 focus:border-[#3b1f5e] focus:outline-none focus:ring-2 focus:ring-[#3b1f5e]/15"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="activity-hours"
                  className="block text-sm font-medium text-[#1f1b16]"
                >
                  Hours per day
                </label>
                <input
                  id="activity-hours"
                  type="number"
                  step="0.5"
                  min="0.5"
                  max="24"
                  required
                  value={hoursInput}
                  onChange={(e) => {
                    setHoursInput(e.target.value);
                    if (errors.hours) setErrors({ ...errors, hours: undefined });
                  }}
                  aria-invalid={Boolean(errors.hours)}
                  aria-describedby={errors.hours ? 'hours-error' : undefined}
                  className={`font-mono-tabular mt-1.5 h-10 w-full rounded-lg border px-3.5 text-sm text-[#1f1b16] focus:outline-none focus:ring-2 ${
                    errors.hours
                      ? 'border-[#dc2626] bg-[#fef2f2] focus:ring-[#dc2626]/20'
                      : 'border-[#1f1b16]/15 bg-[#fdfbf7] focus:border-[#3b1f5e] focus:ring-[#3b1f5e]/15'
                  }`}
                />
                {errors.hours && (
                  <p id="hours-error" className="mt-1 text-xs text-[#dc2626]">
                    {errors.hours}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="activity-rate"
                  className="block text-sm font-medium text-[#1f1b16]"
                >
                  Hourly rate (₹)
                </label>
                <input
                  id="activity-rate"
                  type="number"
                  step="10"
                  min="0"
                  required
                  value={rateInput}
                  onChange={(e) => {
                    setRateInput(e.target.value);
                    setRateEdited(true);
                    if (errors.rate) setErrors({ ...errors, rate: undefined });
                  }}
                  aria-invalid={Boolean(errors.rate)}
                  aria-describedby={errors.rate ? 'rate-error' : 'rate-help'}
                  className={`font-mono-tabular mt-1.5 h-10 w-full rounded-lg border px-3.5 text-sm text-[#1f1b16] focus:outline-none focus:ring-2 ${
                    errors.rate
                      ? 'border-[#dc2626] bg-[#fef2f2] focus:ring-[#dc2626]/20'
                      : 'border-[#1f1b16]/15 bg-[#fdfbf7] focus:border-[#3b1f5e] focus:ring-[#3b1f5e]/15'
                  }`}
                />
                {errors.rate ? (
                  <p id="rate-error" className="mt-1 text-xs text-[#dc2626]">
                    {errors.rate}
                  </p>
                ) : (
                  <p id="rate-help" className="mt-1 text-xs text-[#7b7266]">
                    Starter rate: ₹{getSuggestedRate(category)}/hr (editable)
                  </p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="activity-notes"
                className="block text-sm font-medium text-[#1f1b16]"
              >
                Notes{' '}
                <span className="font-normal text-[#7b7266]">(optional)</span>
              </label>
              <input
                id="activity-notes"
                type="text"
                maxLength={140}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g., School drop-off and homework help"
                className="mt-1.5 h-10 w-full rounded-lg border border-[#1f1b16]/15 bg-[#fdfbf7] px-3.5 text-sm text-[#1f1b16] placeholder:text-[#7b7266]/70 focus:border-[#3b1f5e] focus:outline-none focus:ring-2 focus:ring-[#3b1f5e]/15"
              />
            </div>

            <Button type="submit" className="w-full" variant="secondary">
              <Plus className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              {editingId ? 'Save activity changes' : 'Add activity to care plan'}
            </Button>

            <p className="text-xs leading-relaxed text-[#7b7266]">
              {ratesDisclaimer} You can adjust any hourly rate to match local
              assumptions.
            </p>
          </form>
        </Card>

        {/* Right column: Activities list & summary */}
        <div className="space-y-4 lg:col-span-7">
          <Card padding="md">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1f1b16]/8 pb-4">
              <div>
                <h2 className="text-base font-medium text-[#1f1b16]">
                  Household care activities ({activities.length})
                </h2>
                <p className="text-xs text-[#7b7266]">
                  Review hours and replacement-rate assumptions before calculating.
                </p>
              </div>

              <div className="font-mono-tabular flex items-center gap-2 rounded-lg border border-[#1f1b16]/8 bg-[#efe9df] px-3 py-1.5 text-xs font-medium text-[#1f1b16]">
                <Clock className="h-3.5 w-3.5 text-[#5e554a]" strokeWidth={1.5} aria-hidden="true" />
                <span>Total: {formatHours(totalHoursPerDay)}</span>
              </div>
            </div>

            {activities.length === 0 ? (
              <div className="py-10 text-center space-y-4">
                <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl border border-[#1f1b16]/8 bg-[#efe9df] text-[#5e554a]">
                  <Clock className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-sm font-medium text-[#1f1b16]">
                    No care activities added yet
                  </h3>
                  <p className="mx-auto max-w-md text-[13px] text-[#5e554a]">
                    Use the form on the left to add childcare, eldercare,
                    household, or practical support tasks—or load the sample
                    household to see a worked example.
                  </p>
                </div>
                <Button variant="outline" onClick={loadSampleHousehold}>
                  Load sample care plan
                </Button>
              </div>
            ) : (
              <ul className="divide-y divide-[#1f1b16]/8">
                {activities.map((activity) => (
                  <li
                    key={activity.id}
                    className={`flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between ${
                      editingId === activity.id ? 'bg-[#efe9df]/60 -mx-2 px-2 rounded-lg' : ''
                    }`}
                  >
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <CategoryBadge category={activity.category} />
                        <span className="font-medium text-[#1f1b16] truncate">
                          {activity.label}
                        </span>
                        <Badge variant="neutral">
                          {activity.rate_source === 'illustrative_sample'
                            ? 'Illustrative rate'
                            : 'User-entered rate'}
                        </Badge>
                      </div>

                      <div className="font-mono-tabular flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#5e554a]">
                        <span>{formatHours(activity.hours_per_day)}</span>
                        <span>Rate: {formatINR(activity.rate_per_hour)}/hr</span>
                        {activity.notes && (
                          <span className="font-sans truncate max-w-xs text-[#7b7266]" title={activity.notes}>
                            {activity.notes}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => startEdit(activity)}
                        aria-label={`Edit ${activity.label}`}
                      >
                        <Edit3 className="h-3.5 w-3.5 text-[#5e554a]" strokeWidth={1.5} aria-hidden="true" />
                        Edit
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => handleDelete(activity.id)}
                        aria-label={`Remove ${activity.label}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                        Remove
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Alert variant="info">
            <span>
              Activity hours represent{' '}
              <span className="font-medium text-[#1f1b16]">
                replacement-service hours
              </span>{' '}
              and may overlap (for example, supervising children while cooking).
              Total hours may exceed 24 when multiple services are mapped.
            </span>
          </Alert>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <Button
              variant="ghost"
              onClick={() => setCurrentStep('household')}
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              Back to household
            </Button>

            <Button
              size="lg"
              disabled={activities.length === 0}
              isLoading={isCalculating}
              onClick={handleCalculate}
            >
              Calculate replacement cost
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
