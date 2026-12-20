import { RotateCcw, Server, Sparkles } from 'lucide-react';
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
    <header className="no-print sticky top-0 z-30 border-b border-[#E6E0EE] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <button
          type="button"
          onClick={() => setCurrentStep('landing')}
          className="flex items-center gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B1F5E] rounded-lg p-1 -ml-1"
        >
          <div
            aria-hidden="true"
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#3B1F5E] text-white font-bold text-lg shadow-sm"
          >
            CW
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-lg tracking-tight text-[#1E1633]">
                CareWeave
              </span>
              <span className="hidden sm:inline-flex rounded-md bg-[#FCECF3] px-2 py-0.5 text-[11px] font-semibold text-[#C81E6E]">
                Prototype
              </span>
            </div>
            <p className="hidden sm:block text-xs text-[#5B526B]">
              Replacement-care &amp; family-protection planner
            </p>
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
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B1F5E] ${
              useMockApi
                ? 'border-[#F9DC9C] bg-[#FEF5E4] text-[#92400E] hover:bg-[#FDEBC8]'
                : 'border-[#B6E6E0] bg-[#E8F7F5] text-[#0B7369] hover:bg-[#D5F0EC]'
            }`}
          >
            <Server className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{useMockApi ? 'Demo API' : 'Live API'}</span>
          </button>

          {currentStep === 'landing' ? (
            <Button
              variant="outline"
              size="sm"
              onClick={handleLoadDemo}
              className="hidden sm:inline-flex"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#C81E6E]" aria-hidden="true" />
              Try sample household
            </Button>
          ) : (
            <Button
              variant="ghost"
              size="sm"
              onClick={resetAssessment}
              aria-label="Start over and clear household data"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Start over</span>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
