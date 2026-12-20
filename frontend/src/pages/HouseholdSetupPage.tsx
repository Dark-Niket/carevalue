import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Lock, Sparkles, Users } from 'lucide-react';
import { Alert } from '../components/ui/Alert';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { useCareWeave } from '../context/CareWeaveContext';

export function HouseholdSetupPage() {
  const { household, setHousehold, setCurrentStep, loadSampleHousehold } =
    useCareWeave();

  const [displayName, setDisplayName] = useState(household.display_name);
  const [dependantsInput, setDependantsInput] = useState(
    String(household.dependants),
  );
  const [notes, setNotes] = useState(household.notes ?? '');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedDependants = Number(dependantsInput);
    if (
      dependantsInput.trim() === '' ||
      !Number.isFinite(parsedDependants) ||
      !Number.isInteger(parsedDependants) ||
      parsedDependants < 0 ||
      parsedDependants > 30
    ) {
      setError('Please enter a whole number of dependants between 0 and 30.');
      return;
    }

    setError(null);
    setHousehold({
      display_name: displayName.trim(),
      dependants: parsedDependants,
      notes: notes.trim(),
      currency: 'INR',
    });
    setCurrentStep('care-mapper');
  };

  const handleLoadSample = () => {
    loadSampleHousehold();
    setCurrentStep('care-mapper');
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#C81E6E]">
            Step 1 of 4
          </p>
          <h1 className="text-2xl font-bold text-[#1E1633] sm:text-3xl">
            Household setup
          </h1>
          <p className="mt-1 text-sm text-[#5B526B]">
            Enter basic context for your care plan. No personal identity or
            financial account details are collected.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={handleLoadSample}
          className="self-start sm:self-auto"
        >
          <Sparkles className="h-3.5 w-3.5 text-[#C81E6E]" aria-hidden="true" />
          Use sample household
        </Button>
      </div>

      <Card padding="lg">
        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          {error && (
            <Alert variant="error" title="Check household details">
              {error}
            </Alert>
          )}

          <div>
            <label
              htmlFor="household-name"
              className="block text-sm font-semibold text-[#1E1633]"
            >
              Household display name{' '}
              <span className="font-normal text-[#5B526B]">(optional)</span>
            </label>
            <input
              id="household-name"
              type="text"
              maxLength={80}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="e.g., Sample household or Family Care Plan"
              className="mt-1.5 w-full rounded-xl border border-[#D5CCE3] bg-white px-3.5 py-2.5 text-sm text-[#1E1633] placeholder:text-[#988EA8] focus:border-[#3B1F5E] focus:outline-none focus:ring-2 focus:ring-[#3B1F5E]/20"
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="household-dependants"
                className="block text-sm font-semibold text-[#1E1633]"
              >
                Number of dependants
              </label>
              <div className="relative mt-1.5">
                <Users
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7A6F8E]"
                  aria-hidden="true"
                />
                <input
                  id="household-dependants"
                  type="number"
                  min={0}
                  max={30}
                  step={1}
                  required
                  value={dependantsInput}
                  onChange={(e) => {
                    setDependantsInput(e.target.value);
                    if (error) setError(null);
                  }}
                  aria-describedby="dependants-help"
                  className="w-full rounded-xl border border-[#D5CCE3] bg-white py-2.5 pl-10 pr-3.5 text-sm text-[#1E1633] focus:border-[#3B1F5E] focus:outline-none focus:ring-2 focus:ring-[#3B1F5E]/20"
                />
              </div>
              <p id="dependants-help" className="mt-1 text-xs text-[#5B526B]">
                Children, elders, or family members relying on household care.
              </p>
            </div>

            <div>
              <label
                htmlFor="household-currency"
                className="block text-sm font-semibold text-[#1E1633]"
              >
                Planning currency
              </label>
              <input
                id="household-currency"
                type="text"
                readOnly
                value="INR (₹)"
                aria-describedby="currency-help"
                className="mt-1.5 w-full rounded-xl border border-[#E6E0EE] bg-[#F7F4FB] px-3.5 py-2.5 text-sm font-medium text-[#4B3F63]"
              />
              <p id="currency-help" className="mt-1 text-xs text-[#5B526B]">
                Prototype estimates are displayed in Indian Rupees.
              </p>
            </div>
          </div>

          <div>
            <label
              htmlFor="household-notes"
              className="block text-sm font-semibold text-[#1E1633]"
            >
              Care context notes{' '}
              <span className="font-normal text-[#5B526B]">(optional)</span>
            </label>
            <textarea
              id="household-notes"
              rows={3}
              maxLength={240}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g., School-age child and one senior parent needing daytime assistance."
              className="mt-1.5 w-full rounded-xl border border-[#D5CCE3] bg-white px-3.5 py-2.5 text-sm text-[#1E1633] placeholder:text-[#988EA8] focus:border-[#3B1F5E] focus:outline-none focus:ring-2 focus:ring-[#3B1F5E]/20"
            />
          </div>

          <div className="flex items-start gap-2.5 rounded-xl bg-[#F7F4FB] px-3.5 py-3 text-xs text-[#4B3F63]">
            <Lock className="h-4 w-4 shrink-0 text-[#0D9488] mt-0.5" aria-hidden="true" />
            <p>
              Privacy-first prototype: do not enter Aadhaar, PAN, phone numbers,
              addresses, or medical records.
            </p>
          </div>

          <div className="flex items-center justify-between pt-2">
            <Button
              variant="ghost"
              onClick={() => setCurrentStep('landing')}
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back
            </Button>

            <Button type="submit" size="lg">
              Continue to Care Mapper
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
