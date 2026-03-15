import { getStoredToken, clearStoredToken } from './authService';
import { CandidateCreatePayload, CandidateApiResponse, WorkExperiencePayload, WorkExperienceApiResponse } from '../types/candidate';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3010';

export class CandidateServiceError extends Error {
  constructor(
    public readonly code: 'UNAUTHORIZED' | 'FORBIDDEN' | 'VALIDATION' | 'NOT_FOUND' | 'REQUEST_FAILED',
    message: string,
    public readonly status?: number,
    public readonly details?: unknown
  ) {
    super(message);
    this.name = 'CandidateServiceError';
    Object.setPrototypeOf(this, CandidateServiceError.prototype);
  }
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (response.status === 401) {
    clearStoredToken();
    window.dispatchEvent(new CustomEvent('auth:unauthorized'));
    throw new CandidateServiceError('UNAUTHORIZED', 'Your session has expired. Please sign in again.', 401);
  }

  if (response.status === 403) {
    throw new CandidateServiceError('FORBIDDEN', 'You do not have permission to perform this action.', 403);
  }

  if (response.status === 400) {
    const body = await response.json().catch(() => ({}));
    throw new CandidateServiceError('VALIDATION', 'The provided data is invalid.', 400, body);
  }

  if (!response.ok) {
    throw new CandidateServiceError('REQUEST_FAILED', 'An unexpected error occurred. Please try again.', response.status);
  }

  return response.json() as Promise<T>;
}

function authHeaders(): HeadersInit {
  const token = getStoredToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function createCandidate(payload: CandidateCreatePayload): Promise<CandidateApiResponse> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/api/candidates`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders()
      },
      body: JSON.stringify(payload)
    });
  } catch {
    throw new CandidateServiceError('REQUEST_FAILED', 'Unable to reach the server. Please check your connection.');
  }

  const result = await handleResponse<{ success: boolean; data: CandidateApiResponse }>(response);
  return result.data;
}

export async function createWorkExperience(candidateId: string, payload: WorkExperiencePayload): Promise<WorkExperienceApiResponse> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/api/candidates/${encodeURIComponent(candidateId)}/experience`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders()
      },
      body: JSON.stringify(payload)
    });
  } catch {
    throw new CandidateServiceError('REQUEST_FAILED', 'Unable to reach the server. Please check your connection.');
  }

  const result = await handleResponse<{ success: boolean; data: WorkExperienceApiResponse }>(response);
  return result.data;
}

export async function uploadDocument(candidateId: string, file: File): Promise<void> {
  const formData = new FormData();
  formData.append('file', file);

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/api/candidates/${encodeURIComponent(candidateId)}/documents`, {
      method: 'POST',
      headers: {
        ...authHeaders()
      },
      body: formData
    });
  } catch {
    throw new CandidateServiceError('REQUEST_FAILED', 'Unable to reach the server. Please check your connection.');
  }

  await handleResponse<unknown>(response);
}
