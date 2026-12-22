import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  ILLUSTRATIVE_RATES,
  RATES_DISCLAIMER,
  SAMPLE_ACTIVITIES,
  SAMPLE_HOUSEHOLD,
} from '../data/sampleData';
import {
  ApiClientError,
  calculateReplacementCosts,
  fetchRates,
} from '../services/api';
import type {
  BenefitScenarioResponse,
  CalculateResponse,
  CareActivity,
  HouseholdInfo,
  SampleRateItem,
  WizardStep,
} from '../types/careweave';

interface CareWeaveContextValue {
  currentStep: WizardStep;
  setCurrentStep: (step: WizardStep) => void;
  household: HouseholdInfo;
  setHousehold: React.Dispatch<React.SetStateAction<HouseholdInfo>>;
  activities: CareActivity[];
  setActivities: React.Dispatch<React.SetStateAction<CareActivity[]>>;
  rates: SampleRateItem[];
  ratesDisclaimer: string;
  calculationResult: CalculateResponse | null;
  isCalculating: boolean;
  calculationError: string | null;
  isNetworkFailure: boolean;
  useMockApi: boolean;
  setUseMockApi: (useMock: boolean) => void;
  selectedScenario: BenefitScenarioResponse | null;
  setSelectedScenario: (scenario: BenefitScenarioResponse | null) => void;
  runCalculation: (options?: { useMock?: boolean }) => Promise<CalculateResponse | null>;
  loadSampleHousehold: () => void;
  resetAssessment: () => void;
}

const CareWeaveContext = createContext<CareWeaveContextValue | undefined>(undefined);

const INITIAL_HOUSEHOLD: HouseholdInfo = {
  display_name: '',
  dependants: 1,
  notes: '',
  currency: 'INR',
};

export function CareWeaveProvider({ children }: { children: React.ReactNode }) {
  const [currentStep, setCurrentStep] = useState<WizardStep>('landing');
  const [household, setHousehold] = useState<HouseholdInfo>(INITIAL_HOUSEHOLD);
  const [activities, setActivitiesState] = useState<CareActivity[]>([]);
  const [rates, setRates] = useState<SampleRateItem[]>(ILLUSTRATIVE_RATES);
  const [ratesDisclaimer, setRatesDisclaimer] = useState<string>(RATES_DISCLAIMER);
  const [calculationResult, setCalculationResult] = useState<CalculateResponse | null>(null);
  const [isCalculating, setIsCalculating] = useState<boolean>(false);
  const [calculationError, setCalculationError] = useState<string | null>(null);
  const [isNetworkFailure, setIsNetworkFailure] = useState<boolean>(false);
  const [useMockApi, setUseMockApi] = useState<boolean>(
    import.meta.env.VITE_USE_MOCK_API === 'true',
  );
  const [selectedScenario, setSelectedScenario] =
    useState<BenefitScenarioResponse | null>(null);
  const calcAbortRef = useRef<AbortController | null>(null);
  const calcSeqRef = useRef<number>(0);

  // Clear derived calculation/scenario state whenever activities change so
  // StepperNav and SummaryPage never display stale numbers.
  const setActivities: React.Dispatch<React.SetStateAction<CareActivity[]>> =
    useCallback((updater) => {
      setActivitiesState(updater);
      setCalculationResult(null);
      setCalculationError(null);
      setSelectedScenario(null);
    }, []);

  useEffect(() => {
    let active = true;
    fetchRates({ useMock: useMockApi })
      .then((res) => {
        if (!active) return;
        if (res.rates && res.rates.length > 0) {
          setRates(res.rates);
          setRatesDisclaimer(res.disclaimer);
        }
      })
      .catch(() => {
        // Keep starter illustrative rates if backend /rates is unreachable
      });
    return () => {
      active = false;
    };
  }, [useMockApi]);

  const runCalculation = useCallback(
    async (options?: { useMock?: boolean }): Promise<CalculateResponse | null> => {
      calcAbortRef.current?.abort();
      const controller = new AbortController();
      calcAbortRef.current = controller;
      const seq = ++calcSeqRef.current;

      setIsCalculating(true);
      setCalculationError(null);
      setIsNetworkFailure(false);

      const effectiveUseMock = options?.useMock ?? useMockApi;

      try {
        const result = await calculateReplacementCosts(
          {
            household: {
              display_name: household.display_name.trim() || 'Household',
              dependants: household.dependants,
            },
            care_activities: activities.map((act) => ({
              id: act.id,
              category: act.category,
              label: act.label,
              hours_per_day: act.hours_per_day,
              rate_per_hour: act.rate_per_hour,
              rate_source: act.rate_source,
            })),
          },
          { useMock: effectiveUseMock, signal: controller.signal },
        );
        if (seq !== calcSeqRef.current) {
          return null;
        }
        setCalculationResult(result);
        return result;
      } catch (err) {
        if (
          seq !== calcSeqRef.current ||
          (err instanceof DOMException && err.name === 'AbortError')
        ) {
          return null;
        }
        if (err instanceof ApiClientError) {
          setCalculationError(err.message);
          setIsNetworkFailure(err.isNetworkError);
        } else if (err instanceof Error) {
          setCalculationError(err.message);
        } else {
          setCalculationError('An unexpected error occurred while calculating costs.');
        }
        return null;
      } finally {
        if (seq === calcSeqRef.current) {
          setIsCalculating(false);
        }
      }
    },
    [activities, household.dependants, household.display_name, useMockApi],
  );

  const loadSampleHousehold = useCallback(() => {
    setHousehold({ ...SAMPLE_HOUSEHOLD });
    setActivitiesState(SAMPLE_ACTIVITIES.map((a) => ({ ...a })));
    setCalculationResult(null);
    setCalculationError(null);
    setSelectedScenario(null);
  }, []);

  const resetAssessment = useCallback(() => {
    calcAbortRef.current?.abort();
    setHousehold(INITIAL_HOUSEHOLD);
    setActivitiesState([]);
    setCalculationResult(null);
    setCalculationError(null);
    setSelectedScenario(null);
    setCurrentStep('landing');
  }, []);

  return (
    <CareWeaveContext.Provider
      value={{
        currentStep,
        setCurrentStep,
        household,
        setHousehold,
        activities,
        setActivities,
        rates,
        ratesDisclaimer,
        calculationResult,
        isCalculating,
        calculationError,
        isNetworkFailure,
        useMockApi,
        setUseMockApi,
        selectedScenario,
        setSelectedScenario,
        runCalculation,
        loadSampleHousehold,
        resetAssessment,
      }}
    >
      {children}
    </CareWeaveContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCareWeave() {
  const ctx = useContext(CareWeaveContext);
  if (!ctx) {
    throw new Error('useCareWeave must be used within a CareWeaveProvider');
  }
  return ctx;
}
