import { Check } from 'lucide-react';
import { useCareWeave } from '../../context/CareWeaveContext';
import type { WizardStep } from '../../types/careweave';

interface StepConfig {
  id: WizardStep;
  label: string;
  shortLabel: string;
}

const STEPS: StepConfig[] = [
  { id: 'landing', label: 'Overview', shortLabel: 'Overview' },
  { id: 'household', label: 'Household', shortLabel: 'Household' },
  { id: 'care-mapper', label: 'Care Mapper', shortLabel: 'Mapper' },
  { id: 'dashboard', label: 'Impact Estimate', shortLabel: 'Impact' },
  { id: 'benefit-simulator', label: 'Benefit Simulator', shortLabel: 'Simulator' },
  { id: 'summary', label: 'Summary', shortLabel: 'Summary' },
];

export function StepperNav() {
  const { currentStep, setCurrentStep, activities, calculationResult } =
    useCareWeave();

  if (currentStep === 'landing') {
    return null;
  }

  const currentIndex = STEPS.findIndex((s) => s.id === currentStep);

  const canNavigateTo = (step: WizardStep): boolean => {
    if (step === 'landing' || step === 'household' || step === 'care-mapper') {
      return true;
    }
    if (step === 'dashboard') {
      return activities.length > 0 || calculationResult !== null;
    }
    if (step === 'benefit-simulator' || step === 'summary') {
      return calculationResult !== null;
    }
    return false;
  };

  return (
    <nav
      aria-label="Assessment progress"
      className="no-print border-b border-[#E6E0EE] bg-white"
    >
      <div className="mx-auto max-w-6xl px-4 py-3 sm:px-6">
        <ol className="flex items-center justify-between gap-1 overflow-x-auto sm:gap-2">
          {STEPS.map((step, index) => {
            const isCurrent = step.id === currentStep;
            const isCompleted = index < currentIndex;
            const enabled = canNavigateTo(step.id);

            return (
              <li key={step.id} className="flex flex-1 items-center min-w-fit">
                <button
                  type="button"
                  disabled={!enabled}
                  onClick={() => enabled && setCurrentStep(step.id)}
                  aria-current={isCurrent ? 'step' : undefined}
                  className={`group flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B1F5E] sm:px-3 sm:text-sm ${
                    isCurrent
                      ? 'bg-[#3B1F5E] text-white shadow-sm'
                      : isCompleted
                        ? 'bg-[#F3EEF9] text-[#3B1F5E] hover:bg-[#EAE0F6]'
                        : enabled
                          ? 'text-[#4B3F63] hover:bg-[#F6F3FA]'
                          : 'cursor-not-allowed text-[#A59BB5]'
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                      isCurrent
                        ? 'bg-white text-[#3B1F5E]'
                        : isCompleted
                          ? 'bg-[#0D9488] text-white'
                          : 'bg-[#E6E0EE] text-[#5B526B]'
                    }`}
                  >
                    {isCompleted ? (
                      <Check className="h-3 w-3" aria-hidden="true" />
                    ) : (
                      index + 1
                    )}
                  </span>
                  <span className="hidden md:inline truncate">{step.label}</span>
                  <span className="md:hidden truncate">{step.shortLabel}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </nav>
  );
}
