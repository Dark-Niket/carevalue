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
      className="no-print border-b border-[#1f1b16]/8 bg-[#fdfbf7]"
    >
      <div className="mx-auto max-w-6xl px-4 py-2 sm:px-6">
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
                  className={`flex h-9 w-full items-center gap-2 rounded-lg px-2.5 text-left text-[13px] transition-colors duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3b1f5e] sm:px-3 ${
                    isCurrent
                      ? 'bg-[#efe9df] font-medium text-[#1f1b16]'
                      : isCompleted
                        ? 'text-[#1f1b16] hover:bg-[#efe9df]/60'
                        : enabled
                          ? 'text-[#5e554a] hover:bg-[#efe9df]/50 hover:text-[#1f1b16]'
                          : 'cursor-not-allowed text-[#7b7266]/55'
                  }`}
                >
                  <span
                    className={`font-mono-tabular flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[11px] font-medium ${
                      isCurrent
                        ? 'bg-[#3b1f5e] text-[#fdfbf7]'
                        : isCompleted
                          ? 'bg-[#16a34a]/15 text-[#15803d]'
                          : 'bg-[#1f1b16]/6 text-[#7b7266]'
                    }`}
                  >
                    {isCompleted ? (
                      <Check className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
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
