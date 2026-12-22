import { RotateCcw } from 'lucide-react';
import { useCareWeave } from '../../context/CareWeaveContext';
import { Button } from '../ui/Button';

export function Header() {
  const {
    currentStep,
    useMockApi,
    setUseMockApi,
    loadSampleHousehold,
    setCurrentStep,
    resetAssessment,
  } = useCareWeave();

  const handleLoadDemo = () => {
    loadSampleHousehold();
    setCurrentStep('care-mapper');
  };

  return (
    <header className="no-print sticky top-0 z-30 border-b border-[#1f1b16]/8 bg-[#f7f4ee]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <button
          type="button"
          onClick={() => setCurrentStep('landing')}
          className="flex items-center gap-2.5 text-left rounded-lg px-1 py-1 -ml-1 transition-colors duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#efe9df]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3b1f5e]"
        >
          <span
            aria-hidden="true"
            className="flex h-7 w-7 items-center justify-center rounded-md bg-[#3b1f5e] text-[12px] font-medium tracking-tight text-[#fdfbf7]"
          >
            CW
          </span>
          <div className="flex items-baseline gap-2.5">
            <span className="text-[17px] font-semibold tracking-tight text-[#1f1b16]">
              CareWeave
            </span>
            <span className="hidden sm:inline text-xs text-[#7b7266]">
              Care replacement &amp; benefit planner
            </span>
          </div>
        </button>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => setUseMockApi(!useMockApi)}
            title={
              useMockApi
                ? 'Using local demo responses matching the API contract. Click to use live FastAPI backend.'
                : 'Connected to FastAPI backend. Click to switch to offline demo mode.'
            }
            className="inline-flex h-8 items-center gap-2 rounded-lg border border-[#1f1b16]/10 bg-[#fdfbf7] px-2.5 text-xs font-medium text-[#5e554a] transition-colors duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#efe9df] hover:text-[#1f1b16] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3b1f5e]"
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                useMockApi ? 'bg-[#92400e]' : 'bg-[#16a34a]'
              }`}
              aria-hidden="true"
            />
            <span>{useMockApi ? 'Demo API' : 'Live API'}</span>
          </button>

          {currentStep === 'landing' ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLoadDemo}
              className="hidden sm:inline-flex"
            >
              Try sample household
            </Button>
          ) : (
            <Button
              variant="ghost"
              size="sm"
              onClick={resetAssessment}
              aria-label="Start over and clear household data"
            >
              <RotateCcw className="h-4 w-4 text-[#7b7266]" strokeWidth={1.5} aria-hidden="true" />
              <span className="hidden sm:inline">Start over</span>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
