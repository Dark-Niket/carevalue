import type {
  ApiErrorResponse,
  BenefitScenarioRequest,
  BenefitScenarioResponse,
  CalculateRequest,
  CalculateResponse,
  HealthResponse,
  RatesResponse,
} from '../types/careweave';
import {
  mockCalculateBenefitScenario,
  mockCalculateCosts,
  mockGetHealth,
  mockGetRates,
} from './mockApi';

const DEFAULT_API_BASE_URL = 'http://localhost:8000';
const DEFAULT_TIMEOUT_MS = 10000;

export function getApiBaseUrl(): string {
  return import.meta.env.VITE_API_BASE_URL || DEFAULT_API_BASE_URL;
}

export class ApiClientError extends Error {
  status?: number;
  isNetworkError: boolean;

  constructor(message: string, status?: number, isNetworkError = false) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.isNetworkError = isNetworkError;
  }
}

async function requestJson<T>(
  path: string,
  options?: RequestInit & { timeoutMs?: number },
): Promise<T> {
  const url = `${getApiBaseUrl()}${path}`;
  const controller = new AbortController();
  const timeoutMs = options?.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  let timedOut = false;

  const externalSignal = options?.signal;
  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort();
    } else {
      externalSignal.addEventListener('abort', onExternalAbort, { once: true });
    }
  }

  const timeoutId = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  let response: Response;
  try {
    response = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(options?.headers ?? {}),
      },
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError' && !timedOut) {
      throw err;
    }
    throw new ApiClientError(
      timedOut
        ? 'The CareWeave calculation server took too long to respond. Check that the backend is running or switch to demo mode.'
        : 'Unable to reach the CareWeave calculation server. Check that the backend is running or switch to demo mode.',
      undefined,
      true,
    );
  } finally {
    clearTimeout(timeoutId);
    externalSignal?.removeEventListener('abort', onExternalAbort);
  }

  if (!response.ok) {
    let detail = `Request failed with status ${response.status}`;
    try {
      const errBody = (await response.json()) as Partial<ApiErrorResponse>;
      if (typeof errBody.detail === 'string' && errBody.detail.trim()) {
        detail = errBody.detail;
      }
    } catch {
      // Ignore JSON parse errors on non-JSON error responses
    }
    throw new ApiClientError(detail, response.status, false);
  }

  return (await response.json()) as T;
}

export interface ApiClientOptions {
  useMock: boolean;
  signal?: AbortSignal;
}

export async function checkHealth(
  options: ApiClientOptions,
): Promise<HealthResponse> {
  if (options.useMock) {
    return mockGetHealth();
  }
  return requestJson<HealthResponse>('/health', {
    method: 'GET',
    signal: options.signal,
  });
}

export async function fetchRates(
  options: ApiClientOptions,
): Promise<RatesResponse> {
  if (options.useMock) {
    return mockGetRates();
  }
  return requestJson<RatesResponse>('/api/v1/rates', {
    method: 'GET',
    signal: options.signal,
  });
}

export async function calculateReplacementCosts(
  payload: CalculateRequest,
  options: ApiClientOptions,
): Promise<CalculateResponse> {
  if (options.useMock) {
    return mockCalculateCosts(payload);
  }
  return requestJson<CalculateResponse>('/api/v1/calculate', {
    method: 'POST',
    body: JSON.stringify(payload),
    signal: options.signal,
  });
}

export async function simulateBenefitScenario(
  payload: BenefitScenarioRequest,
  options: ApiClientOptions,
): Promise<BenefitScenarioResponse> {
  if (options.useMock) {
    return mockCalculateBenefitScenario(payload);
  }
  return requestJson<BenefitScenarioResponse>('/api/v1/benefit-scenarios', {
    method: 'POST',
    body: JSON.stringify(payload),
    signal: options.signal,
  });
}
